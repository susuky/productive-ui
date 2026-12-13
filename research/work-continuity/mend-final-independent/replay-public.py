#!/usr/bin/env python3
"""Copy the fixed independent review to a temporary workspace and replay it."""
from pathlib import Path
import os, shutil, subprocess, sys, tempfile
packet=Path(__file__).resolve().parent
repo=next(p for p in packet.parents if (p/".git").exists())
parent=repo/".artifacts"/"replays"
parent.mkdir(parents=True,exist_ok=True)
work=Path(tempfile.mkdtemp(prefix="mend-final-",dir=parent))
for name in ("baseline","candidate","review"):
 shutil.copytree(packet/name,work/name)
shutil.copyfile(packet/"source.json",work/"source.json")
env=os.environ.copy()
env["NODE_PATH"]=str(repo/"node_modules")+(os.pathsep+env["NODE_PATH"] if env.get("NODE_PATH") else "")
print("Replay workspace:",work,flush=True)
raise SystemExit(subprocess.run([sys.executable,"replay.py",*sys.argv[1:]],cwd=work/"review",env=env).returncode)
