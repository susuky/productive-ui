#!/usr/bin/env python3
"""Probe observed Apple lookup ranking/platform-selection risks at the sealed source snapshot."""
import json
from pathlib import Path
import subprocess
import sys

REPO = Path(__file__).resolve().parents[4]
OUT = REPO / "evidence/v08/skill-adoption-cold-232/runtime"
SCRIPT = OUT / "skill/scripts/apple-guidance.py"
queries = [
    ("apple-macos-typography", ["typography", "--platform", "Mac", "--framework", "Tauri", "--format", "json"]),
    ("apple-macos-typography-id", ["--id", "typography", "--platform", "Mac", "--framework", "Tauri", "--format", "json"]),
    ("apple-tauri-menus-two", ["menus", "--framework", "Tauri", "--limit", "2", "--format", "json"]),
]
for name, args in queries:
    argv=[sys.executable,str(SCRIPT)]+args
    p=subprocess.run(argv,cwd=REPO,text=True,capture_output=True,timeout=10)
    (OUT/(name+".json")).write_text(json.dumps({"name":name,"argv":argv,"returncode":p.returncode,"stdout":p.stdout,"stderr":p.stderr},ensure_ascii=False,indent=2)+"\n")
    print(name+": "+str(p.returncode),flush=True)
