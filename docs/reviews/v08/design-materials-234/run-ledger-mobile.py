#!/usr/bin/env python3
"""Replay only ledger at 390px against the unchanged runtime-2 product/material source."""
import http.server
import json
from pathlib import Path
import subprocess
import threading

REPO = Path(__file__).resolve().parents[4]
WORK = REPO / ".artifacts/design-materials-234"
OUT = REPO / "evidence/v08/design-materials-234/runtime-3"
OUT.mkdir(parents=True, exist_ok=True)

class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(WORK / "products"), **kwargs)
    def log_message(self, *args):
        pass

server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Handler)
thread = threading.Thread(target=server.serve_forever, daemon=True)
thread.start()
argv = ["node", str(REPO / "docs/reviews/v08/design-materials-234/replay-products.mjs"),
        "http://127.0.0.1:" + str(server.server_port), str(OUT / "browser"),
        str(WORK / "skill"), "ledger", "390"]
try:
    process = subprocess.run(argv, cwd=REPO, text=True, capture_output=True, timeout=120)
    result = {"argv": argv, "returncode": process.returncode, "stdout": process.stdout, "stderr": process.stderr,
              "product_source": "runtime-2/source/products/ledger/index.html",
              "materials_source": "runtime-2/source/skills/productive-ui",
              "observation": "Keep initial native-focus geometry; perform native wheel, edit and restore text before checking reachability."}
    (OUT / "browser-ledger-mobile.json").write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n")
    print(process.stdout)
    if process.stderr:
        print(process.stderr)
finally:
    server.shutdown()
    server.server_close()
    thread.join(timeout=2)
raise SystemExit(process.returncode)
