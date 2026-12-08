#!/usr/bin/env python3
"""Source-review probes for the exact Productive UI shipping commit.
Run: python3 docs/reviews/v08/skill-adoption-cold-232/run-source-probes.py
All writes remain in evidence/v08/skill-adoption-cold-232/runtime/.
"""
import contextlib
import http.server
import json
from pathlib import Path
import subprocess
import sys
import threading

REPO = Path(__file__).resolve().parents[4]
COMMIT = "f1f5592c365a072e3ba34bb1dac43e32e75aaa1a"
OUT = REPO / "evidence/v08/skill-adoption-cold-232/runtime"
SNAP = OUT / "skill"
OUT.mkdir(parents=True, exist_ok=True)
FILES = [
    "scripts/design-catalog.py", "scripts/export-design-system.py",
    "scripts/apple-guidance.py", "scripts/read-diagram.py",
    "scripts/audit-page.mjs", "scripts/audit-interface.mjs",
    "scripts/text-enlargement.mjs", "data/design-catalog.json",
    "data/apple-guidance.json", "data/apple-topics.json",
    "data/apple-frameworks.json", "data/HALLMARK-MIT-LICENSE.txt",
]
for rel in FILES:
    path = SNAP / rel
    path.parent.mkdir(parents=True, exist_ok=True)
    value = subprocess.run(["git", "show", COMMIT + ":skills/productive-ui/" + rel],
                           cwd=REPO, check=True, capture_output=True).stdout
    path.write_bytes(value)

observations = []
def run(name, args, timeout=30):
    try:
        p = subprocess.run(args, cwd=REPO, text=True, capture_output=True, timeout=timeout)
        row = {"name": name, "argv": [str(x) for x in args],
               "returncode": p.returncode, "stdout": p.stdout, "stderr": p.stderr}
    except subprocess.TimeoutExpired as e:
        def decode(v): return v.decode("utf-8", "replace") if isinstance(v, bytes) else (v or "")
        row = {"name": name, "argv": [str(x) for x in args], "timeout_seconds": timeout,
               "stdout": decode(e.stdout), "stderr": decode(e.stderr)}
    (OUT / (name + ".json")).write_text(json.dumps(row, ensure_ascii=False, indent=2) + "\n")
    observations.append(row)
    print(name + ": " + str(row.get("returncode", "timeout")), flush=True)
    return row

py = sys.executable
catalog = str(SNAP / "scripts/design-catalog.py")
apple = str(SNAP / "scripts/apple-guidance.py")
run("catalog-ordinary-coffee", [py, catalog, "search", "coffee", "beans", "tasting", "notes", "mobile", "--kind", "style"])
run("catalog-supported-repair", [py, catalog, "search", "community", "repair", "intake", "volunteer", "--kind", "style"])
run("catalog-unseen-medical", [py, catalog, "search", "pediatric", "orthodontics", "appointments", "reassurance", "--kind", "style"])
run("catalog-native-version", [py, catalog, "search", "react-native", "accessibility", "--kind", "stack", "--version", "0.88"])
run("materialize-field-notes", [py, catalog, "materialize", "--style", "field-notes", "--out", str(OUT / "brand")])
run("apple-framework-topic", [py, apple, "widgets", "--framework", "Flutter", "--limit", "1", "--article", "--timeout", "15", "--format", "json"], timeout=22)
run("apple-current-menu", [py, apple, "menus", "--platform", "Mac", "--framework", "Tauri", "--limit", "1", "--format", "json"])
source = OUT / "original.drawio"
source.write_text('<mxfile><diagram name="Repair flow" id="repair"><mxGraphModel><root><mxCell id="0"/><mxCell id="1" parent="0"/><mxCell id="a" value="Receive a bicycle" vertex="1" parent="1"><mxGeometry x="30" y="40" width="160" height="60" as="geometry"/></mxCell><mxCell id="b" value="Assign a volunteer" vertex="1" parent="1"><mxGeometry x="250" y="40" width="170" height="60" as="geometry"/></mxCell><mxCell id="ab" value="Eligible" edge="1" source="a" target="b" parent="1"><mxGeometry relative="1" as="geometry"/></mxCell></root></mxGraphModel></diagram></mxfile>')
run("drawio-original-import", [py, str(SNAP / "scripts/read-diagram.py"), str(source), "--format", "drawio"])

fixture = OUT / "fixture"
fixture.mkdir(exist_ok=True)
style = "body{font:16px/1.5 system-ui;color:#111;background:#fff;margin:20px}main{max-width:36rem}input,button{font:inherit;min-height:44px}label{display:block}button:focus-visible,input:focus-visible{outline:3px solid #124ccc;outline-offset:3px}"
head = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Repair intake</title><style>' + style + '</style></head><body><main><h1>Repair intake</h1>'
(fixture / "broken.html").write_text(head + '<input><button></button></main></body></html>')
(fixture / "repaired.html").write_text(head + '<label for="item">Item</label><input id="item"><button type="button">Save item</button></main></body></html>')
class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw): super().__init__(*a, directory=str(fixture), **kw)
    def log_message(self, *a): pass
server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), QuietHandler)
thread = threading.Thread(target=server.serve_forever, daemon=True)
thread.start()
try:
    port = server.server_port
    for state in ("broken", "repaired"):
        run("rendered-audit-" + state,
            ["node", str(SNAP / "scripts/audit-page.mjs"),
             "http://127.0.0.1:" + str(port) + "/" + state + ".html",
             "--viewport", "390x480", "--axe"], timeout=40)
finally:
    server.shutdown()
    server.server_close()
    thread.join(timeout=2)

summary = {
    "target_commit": COMMIT,
    "purpose": "Documented command usability, searchable guidance, materialized artifacts, native diagram reading, and a genuine broken/repaired rendered audit.",
    "observations": [{"name": r["name"], "returncode": r.get("returncode"), "timeout_seconds": r.get("timeout_seconds")}
                     for r in observations],
}
(OUT / "summary.json").write_text(json.dumps(summary, ensure_ascii=False, indent=2) + "\n")
print(str(OUT / "summary.json"))
