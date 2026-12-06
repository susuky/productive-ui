#!/usr/bin/env python3
"""Copy the current actual source into the owned refinement workspace."""
import json, shutil
from pathlib import Path
root = Path("/home/nvidia/ping/productive-ui")
actual = Path("/home/nvidia/ping/kanso")
owned = root / ".artifacts/kanso-refinement-48"
before = owned / "source-before"
if before.exists():
    raise SystemExit("source-before already exists; preserving first snapshot")
before.mkdir(parents=True)
copied = []
for name in ("src", "public", "server", "shared", "types"):
    source = actual / name
    if source.exists():
        shutil.copytree(source, before/name)
        copied.append(name)
for source in actual.iterdir():
    if source.is_file() and not source.name.startswith(".") and (source.suffix in (".json", ".js", ".mjs", ".ts", ".html", ".css") or source.name in ("package-lock.json",)):
        shutil.copy2(source,before/source.name)
        copied.append(source.name)
(before/"node_modules").symlink_to(actual/"node_modules", target_is_directory=True)
candidate = owned / "source-candidate"
shutil.copytree(before,candidate,symlinks=True)
evidence = root / "evidence/v08/kanso-refinement-48"
evidence.mkdir(parents=True, exist_ok=True)
(evidence/"snapshot.json").write_text(json.dumps({"source":str(actual),"source_before":str(before),"source_candidate":str(candidate),"copied_roots":copied},ensure_ascii=False,indent=2))
print(json.dumps({"snapshot":"complete","copied_roots":copied,"source":str(candidate)},ensure_ascii=False), flush=True)
