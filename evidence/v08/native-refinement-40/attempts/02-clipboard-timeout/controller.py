#!/usr/bin/env python3
import datetime, json, os, pathlib, re, shutil, subprocess, sys, threading, time, urllib.parse
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from socketserver import TCPServer

ROOT = pathlib.Path(os.environ["NR40_ROOT"])
OUT = pathlib.Path(os.environ["NR40_OUT"])
SIM = os.environ["NR40_SIM"]
KIT = pathlib.Path(os.environ["NR40_KIT"])
INPUTS = json.loads((KIT / "inputs.json").read_text())
LOCK = threading.Lock()
OFFLINE_TOKEN = None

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



class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        global OFFLINE_TOKEN
        route = urllib.parse.urlparse(self.path)
        q = urllib.parse.parse_qs(route.query)
        try:
            if route.path == "/health":
                data = {"ready": True, "utc": now()}
            elif route.path in ["/clipboard", "/original"]:
                key = q["key"][0]
                def original(path):
                    value = INPUTS
                    for component in path.split("."):
                        value = value[int(component)] if isinstance(value, list) else value[component]
                    if not isinstance(value, str):
                        raise ValueError("Clipboard request must select an original string")
                    return value
                value = "\n\n".join([original(key) for key in q.get("prefix", [])] + [original(key)])
                if route.path == "/clipboard":
                    for attempt in range(1, 6):
                        result = command(["xcrun", "simctl", "pbcopy", SIM], data=value.encode())
                        event("clipboard-command", attempt=attempt, **result)
                        if result["exit_code"] == 0 or "code=60" not in result["stderr"]:
                            break
                        if attempt < 5:
                            time.sleep(1)
                    if result["exit_code"] != 0:
                        raise RuntimeError(result["stderr"])
                    event("clipboard-original", key=key, characters=len(value))
                else:
                    event("original-read", key=key, characters=len(value))
                data = {"key": key, "value": value}
            elif route.path == "/text-size":
                value = q.get("value", [""])[0]
                args = ["xcrun", "simctl", "ui", SIM, "content_size"]
                if value:
                    if value not in ["large", "accessibility-extra-extra-extra-large"]:
                        raise ValueError("Unsupported review size")
                    args.append(value)
                result = command(args)
                event("actual-ios-text-size", value=value, **result)
                data = result
            elif route.path == "/network":
                mode = q.get("mode", ["status"])[0]
                if mode == "offline":
                    rules = OUT / "offline-rules.txt"
                    rules.write_text("block drop out quick on ! lo0 all" + chr(10))
                    loaded = command(["sudo", "-n", "pfctl", "-a", "com.apple/native-refinement-40", "-f", str(rules)])
                    enabled = command(["sudo", "-n", "pfctl", "-E"])
                    token_lines = (enabled["stderr"] + enabled["stdout"]).splitlines()
                    OFFLINE_TOKEN = next((line.split(":", 1)[1].strip() for line in token_lines if line.strip().startswith("Token") and ":" in line), None)
                    event("offline-enabled", loaded=loaded, enabled=enabled, token=OFFLINE_TOKEN)
                elif mode == "online":
                    cleared = command(["sudo", "-n", "pfctl", "-a", "com.apple/native-refinement-40", "-F", "rules"])
                    disabled = command(["sudo", "-n", "pfctl", "-X", OFFLINE_TOKEN]) if OFFLINE_TOKEN else None
                    OFFLINE_TOKEN = None
                    event("offline-disabled", cleared=cleared, disabled=disabled)
                probe = command(["curl", "--max-time", "5", "-I", "https://www.apple.com/library/test/success.html"], timeout=8)
                rules_now = command(["sudo", "-n", "pfctl", "-a", "com.apple/native-refinement-40", "-sr"])
                main_rules = command(["sudo", "-n", "pfctl", "-sr"])
                status = command(["sudo", "-n", "pfctl", "-s", "info"])
                data = {"mode": mode, "probe": probe, "rules": rules_now, "main_rules": main_rules, "status": status}
                event("network-observation", **data)
            elif route.path == "/variant":
                data = {"variant": os.environ["NR40_VARIANT"]}
            elif route.path == "/seed":
                case = q["case"][0]
                if case not in ["original-final", "original-draft"]:
                    raise ValueError("Unknown sealed fixture")
                container = command(["xcrun", "simctl", "get_app_container", SIM, "com.productiveui.afterlight", "data"])
                if container["exit_code"]:
                    raise RuntimeError(container["stderr"])
                target = pathlib.Path(container["stdout"].strip()) / "Documents" / "afterlight.json"
                target.parent.mkdir(parents=True, exist_ok=True)
                shutil.copy2(KIT / (case + ".json"), target)
                data = {"case": case, "complete_native_document": json.loads(target.read_text())}
                event("sealed-native-fixture-restored", **data)
            elif route.path == "/snapshot":
                data = snapshot(q["name"][0])
            else:
                raise ValueError("Unknown native comparison control route")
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

class LoopbackHTTPServer(ThreadingHTTPServer):
    def server_bind(self):
        # This controller serves only loopback. Avoid HTTPServer's unused
        # reverse DNS lookup before its listening socket becomes ready.
        TCPServer.server_bind(self)
        self.server_name = "localhost"
        self.server_port = self.server_address[1]

event("host-start", simulator=SIM, port=8766)
server = LoopbackHTTPServer(("127.0.0.1", 8766), Handler)
event("host-ready", simulator=SIM, port=8766)
server.serve_forever()
