#!/usr/bin/env python3
import datetime, json, os, pathlib, re, shutil, subprocess, sys, threading, time, urllib.parse
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

ROOT = pathlib.Path(os.environ["NC22_ROOT"])
OUT = pathlib.Path(os.environ["NC22_OUT"])
SIM = os.environ["NC22_SIM"]
INPUTS = json.loads((ROOT / "docs/reviews/v08/native-cold-22/inputs.json").read_text())
STATE = {"interface": None, "restore_pid": None, "disconnected": False}
LOCK = threading.Lock()

def now():
    return datetime.datetime.now(datetime.timezone.utc).isoformat()

def event(kind, **data):
    row = {"utc": now(), "kind": kind, **data}
    with LOCK:
        with (OUT / "host-events.jsonl").open("a") as f:
            f.write(json.dumps(row, ensure_ascii=False) + "\n")
    return row

def command(args, timeout=20, data=None):
    p = subprocess.run(args, input=data, capture_output=True, timeout=timeout)
    return {"argv": args, "exit_code": p.returncode, "stdout": p.stdout.decode("utf-8", "replace"), "stderr": p.stderr.decode("utf-8", "replace")}

def observe(name):
    row = {
        "network": command(["/sbin/ifconfig", STATE["interface"]]) if STATE["interface"] else None,
        "route": command(["/sbin/route", "-n", "get", "default"]),
        "https": command(["/usr/bin/curl", "--noproxy", "*", "--connect-timeout", "4", "--max-time", "7", "-fsS", "https://www.apple.com/library/test/success.html"], timeout=10)
    }
    return event("network-observation", name=name, **row)

def restore():
    if STATE["interface"]:
        result = command(["sudo", "/sbin/ifconfig", STATE["interface"], "up"])
        STATE["disconnected"] = False
        event("explicit-restore", **result)
        time.sleep(4)
    return observe("after-restoration")

def start_offline():
    route = command(["/sbin/route", "-n", "get", "default"])
    match = re.search(r"interface:\s+(\S+)", route["stdout"])
    if not match:
        raise RuntimeError("No default network interface")
    STATE["interface"] = match.group(1)
    before = observe("before-disconnect")
    if before["https"]["exit_code"] != 0:
        raise RuntimeError("Baseline HTTPS observation failed")
    script = OUT / "scheduled-network-restore.sh"
    script.write_text("#!/bin/bash\nsleep 240\n/usr/bin/sudo /sbin/ifconfig " + STATE["interface"] + " up\n/bin/date -u +%Y-%m-%dT%H:%M:%SZ\n")
    handle = (OUT / "scheduled-network-restore.log").open("ab")
    proc = subprocess.Popen(["/bin/bash", str(script)], stdout=handle, stderr=subprocess.STDOUT, start_new_session=True)
    STATE["restore_pid"] = proc.pid
    event("restoration-scheduled-before-disconnect", pid=proc.pid, delay_seconds=240, script=str(script))
    down = command(["sudo", "/sbin/ifconfig", STATE["interface"], "down"])
    event("interface-disconnected", **down)
    STATE["disconnected"] = down["exit_code"] == 0
    time.sleep(1)
    during = observe("during-disconnect")
    if down["exit_code"] != 0 or during["https"]["exit_code"] == 0:
        restore()
        raise RuntimeError("Network disconnection was not established")
    return {"offline": True, "utc": now(), "interface": STATE["interface"]}

def snapshot(name):
    name = re.sub(r"[^a-zA-Z0-9_-]", "_", name)
    result = command(["xcrun", "simctl", "get_app_container", SIM, "com.productiveui.afterlight", "data"])
    if result["exit_code"] != 0:
        raise RuntimeError(result["stderr"])
    src = pathlib.Path(result["stdout"].strip())
    dest = OUT / "data-snapshots" / name
    dest.mkdir(parents=True, exist_ok=True)
    rows = []
    for part in ["Documents", "Library/Application Support", "Library/Preferences"]:
        origin = src / part
        if origin.exists():
            shutil.copytree(origin, dest / part, dirs_exist_ok=True)
    for path in sorted(dest.rglob("*")):
        if path.is_file():
            rows.append({"path": str(path.relative_to(dest)), "size_bytes": path.stat().st_size})
    event("data-snapshot", name=name, files=rows)
    return {"name": name, "files": rows}


def prepare_narrow():
    if STATE.get("narrow"):
        return STATE["narrow"]
    result = command(["xcrun", "simctl", "create", "NativeCold22Narrow", "com.apple.CoreSimulator.SimDeviceType.iPhone-SE-3rd-generation", "com.apple.CoreSimulator.SimRuntime.iOS-26-5"])
    if result["exit_code"] != 0:
        raise RuntimeError(result["stderr"])
    narrow = result["stdout"].strip()
    STATE["narrow"] = {"status": "preparing", "simulator": narrow}
    event("narrow-simulator-created", simulator=narrow, device="iPhone SE (3rd generation)")
    def work():
        try:
            base = OUT.parent
            (base / "primary-simulator-id.txt").write_text(SIM + "\n")
            steps = [
                (["xcrun", "simctl", "boot", narrow], 30),
                (["xcrun", "simctl", "bootstatus", narrow, "-b"], 300),
                (["xcrun", "simctl", "ui", narrow, "appearance", "light"], 30),
                (["xcrun", "simctl", "ui", narrow, "content_size", "large"], 30),
                (["xcrun", "simctl", "install", narrow, str(base / "frozen/Afterlight.app")], 30)
            ]
            for argv, timeout in steps:
                result = command(argv, timeout=timeout)
                event("narrow-setup-command", **result)
                if result["exit_code"] != 0:
                    raise RuntimeError(result["stderr"])
            (base / "simulator-id.txt").write_text(narrow + "\n")
            (base / "narrow-simulator-id.txt").write_text(narrow + "\n")
            STATE["narrow"] = {"status": "ready", "simulator": narrow}
            event("narrow-ready", simulator=narrow)
        except Exception as error:
            STATE["narrow"] = {"status": "failed", "simulator": narrow, "error": repr(error)}
            event("narrow-setup-failed", error=repr(error))
    threading.Thread(target=work, daemon=True).start()
    return STATE["narrow"]


def release_extra_simulator():
    if STATE.get("release"):
        return STATE["release"]
    target = "B5F76A68-5418-4E56-ADF2-6618D5152D49"
    STATE["release"] = {"status": "running", "simulator": target}
    def work():
        try:
            result = command(["xcrun", "simctl", "shutdown", target], timeout=180)
            event("release-task-owned-extra-simulator", **result)
            STATE["release"] = {"status": "done", "result": result}
        except Exception as error:
            STATE["release"] = {"status": "failed", "error": repr(error)}
            event("release-extra-failed", error=repr(error))
    threading.Thread(target=work, daemon=True).start()
    return STATE["release"]

class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        route = urllib.parse.urlparse(self.path)
        q = urllib.parse.parse_qs(route.query)
        try:
            if route.path == "/health":
                data = {"ready": True, "utc": now()}
            elif route.path == "/clipboard":
                key = q["key"][0]
                value = INPUTS
                for component in key.split("."):
                    value = value[int(component)] if isinstance(value, list) else value[component]
                if not isinstance(value, str):
                    raise ValueError("Clipboard request must select one original string")
                prefixes = []
                for prefix_key in q.get("prefix", []):
                    prefix_value = INPUTS
                    for component in prefix_key.split("."):
                        prefix_value = prefix_value[int(component)] if isinstance(prefix_value, list) else prefix_value[component]
                    prefixes.append(prefix_value)
                value = "\n\n".join(prefixes + [value])
                result = command(["xcrun", "simctl", "pbcopy", SIM], data=value.encode())
                if result["exit_code"] != 0:
                    raise RuntimeError(result["stderr"])
                event("clipboard-original", key=key, characters=len(value))
                data = {"key": key, "value": value}
            elif route.path == "/release-extra":
                data = release_extra_simulator()
            elif route.path == "/release-state":
                data = STATE.get("release", {"status": "not-started"})
            elif route.path == "/prepare-narrow":
                data = prepare_narrow()
            elif route.path == "/narrow-state":
                data = STATE.get("narrow", {"status": "not-started"})
            elif route.path == "/snapshot":
                data = snapshot(q["name"][0])
            elif route.path == "/content-size":
                category = q["category"][0]
                if category not in ["large", "accessibility-extra-extra-extra-large"]:
                    raise ValueError("Unsupported review category")
                result = command(["xcrun", "simctl", "ui", SIM, "content_size", category])
                event("content-size", category=category, **result)
                data = result
            elif route.path == "/offline/start":
                data = start_offline()
            elif route.path == "/offline/finish":
                during = observe("after-ui-readback-before-restoration")
                data = {"final_offline_observation": during, "restoration": restore()}
            else:
                raise ValueError("Unknown review control route")
            payload = json.dumps(data, ensure_ascii=False).encode()
            self.send_response(200)
        except Exception as error:
            event("host-error", route=self.path, error=repr(error))
            payload = json.dumps({"error": repr(error)}).encode()
            self.send_response(500)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(payload)))
        self.end_headers()
        self.wfile.write(payload)
    def log_message(self, fmt, *args):
        pass

event("host-start", simulator=SIM, port=8766)
ThreadingHTTPServer(("127.0.0.1", 8766), Handler).serve_forever()
