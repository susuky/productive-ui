#!/usr/bin/env python3
import datetime, json, os, pathlib, re, shutil, subprocess, sys, threading, time, urllib.parse
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from socketserver import TCPServer

ROOT = pathlib.Path(os.environ["NC22_ROOT"])
OUT = pathlib.Path(os.environ["NC22_OUT"])
SIM = os.environ["NC22_SIM"]
INPUTS = json.loads((ROOT / "docs/studies/plain-brief-native/refinement-2/inputs.json").read_text())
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
                    result = command(["xcrun", "simctl", "pbcopy", SIM], data=value.encode())
                    event("clipboard-command", attempt=1, **result)
                    if result["exit_code"] != 0 and "code=60" in result["stderr"]:
                        result = command(["xcrun", "simctl", "pbcopy", SIM], data=value.encode())
                        event("clipboard-command", attempt=2, **result)
                    if result["exit_code"] != 0:
                        raise RuntimeError(result["stderr"])
                    event("clipboard-original", key=key, characters=len(value))
                else:
                    event("original-read", key=key, characters=len(value))
                data = {"key": key, "value": value}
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
