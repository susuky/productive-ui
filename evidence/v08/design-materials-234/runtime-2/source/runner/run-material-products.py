#!/usr/bin/env python3
"""Build the material overlay and replay three independent ordinary product tasks.

Run: python3 docs/reviews/v08/design-materials-234/run-material-products.py
All writes stay in .artifacts/design-materials-234 or evidence/v08/design-materials-234.
The product source files are prepared separately; the runner never edits canonical source.
"""
import http.server
import json
from pathlib import Path
import shutil
import subprocess
import sys
import threading
import urllib.request

REPO = Path(__file__).resolve().parents[4]
COMMIT = "f1f5592c365a072e3ba34bb1dac43e32e75aaa1a"
WORK = REPO / ".artifacts/design-materials-234"
SKILL = WORK / "skill"
PRODUCTS = WORK / "products"
EVIDENCE = REPO / "evidence/v08/design-materials-234"
OUT = EVIDENCE / "runtime-2"
OVERLAY = EVIDENCE / "overlay/skills/productive-ui"
OUT.mkdir(parents=True, exist_ok=True)
for rel in ("data/design-catalog.json", "data/HALLMARK-MIT-LICENSE.txt",
            "scripts/export-design-system.py", "scripts/audit-interface.mjs",
            "scripts/audit-page.mjs", "scripts/text-enlargement.mjs"):
    result = subprocess.run(["git", "show", COMMIT + ":skills/productive-ui/" + rel],
                            cwd=REPO, capture_output=True, check=True)
    target = SKILL / rel
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_bytes(result.stdout)
shutil.copytree(OVERLAY, SKILL, dirs_exist_ok=True)

def run(name, argv, timeout=60):
    process = subprocess.run(argv, cwd=REPO, text=True, capture_output=True, timeout=timeout)
    result = {"name": name, "argv": [str(arg) for arg in argv],
              "returncode": process.returncode, "stdout": process.stdout, "stderr": process.stderr}
    (OUT / (name + ".json")).write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n")
    print(name + ": " + str(process.returncode), flush=True)
    return result

for name, style in (("pottery", "clay-shelf"), ("clinic", "cobalt-civic"), ("ledger", "carbon-workshop")):
    result = run("materialize-" + name, [sys.executable, str(SKILL / "scripts/design-catalog.py"),
                 "materialize", "--style", style, "--intent", str(PRODUCTS / name / "design.intent.json"),
                 "--out", str(PRODUCTS / name / "brand")])
    if result["returncode"]:
        print(result["stderr"])
        raise SystemExit(result["returncode"])
legacy = run("materialize-without-intent", [sys.executable, str(SKILL / "scripts/design-catalog.py"),
    "materialize", "--style", "field-notes", "--out", str(WORK / "legacy-kit")])
if legacy["returncode"]:
    print(legacy["stderr"])
    raise SystemExit(legacy["returncode"])

photo_dir = PRODUCTS / "pottery/photos"
photo_dir.mkdir(exist_ok=True)
photos = [
    {"path": "hands.jpg", "title": "Hands making pottery", "creator": "Eman abdelkader12",
     "source": "https://commons.wikimedia.org/wiki/File:Hands_making_pottery.jpg",
     "asset_url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9d/Hands_making_pottery.jpg/1280px-Hands_making_pottery.jpg",
     "license": "CC BY-SA 4.0", "license_url": "https://creativecommons.org/licenses/by-sa/4.0/",
     "use": "Hero; object-fit crop. Credit and license remain in the page footer."},
    {"path": "wheel.jpg", "title": "Pottery, pot on wheel", "creator": "Asifsaleheen",
     "source": "https://commons.wikimedia.org/wiki/File:Pottery,_pot_on_wheel.jpg",
     "asset_url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8a/Pottery%2C_pot_on_wheel.jpg/1280px-Pottery%2C_pot_on_wheel.jpg",
     "license": "CC BY-SA 4.0", "license_url": "https://creativecommons.org/licenses/by-sa/4.0/",
     "use": "Course area; object-fit crop. Credit and license remain in the page footer."}
]
for photo in photos:
    target = photo_dir / photo["path"]
    if not target.exists():
        request = urllib.request.Request(photo["asset_url"], headers={
            "User-Agent": "ProductiveUI-MediaBot/0.8 (+https://github.com/susuky/productive-ui)"})
        with urllib.request.urlopen(request, timeout=45) as response:
            target.write_bytes(response.read())
(OUT / "photo-sources.json").write_text(json.dumps(photos, ensure_ascii=False, indent=2) + "\n")

class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(PRODUCTS), **kwargs)
    def log_message(self, *args):
        pass
server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Handler)
thread = threading.Thread(target=server.serve_forever, daemon=True)
thread.start()
try:
    result = run("browser-products", ["node", str(REPO / "docs/reviews/v08/design-materials-234/replay-products.mjs"),
        "http://127.0.0.1:" + str(server.server_port), str(OUT / "browser"), str(SKILL)], timeout=300)
    print(result["stdout"])
    if result["stderr"]:
        print(result["stderr"])
finally:
    server.shutdown()
    server.server_close()
    thread.join(timeout=2)
raise SystemExit(result["returncode"])
