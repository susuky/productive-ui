#!/usr/bin/env python3
"""Rebuild frozen successor source files from retained preimages and the exact patch."""
from pathlib import Path
import json, shutil, subprocess, sys
root=Path(__file__).resolve().parents[4]
report=Path(__file__).resolve().parent
destination=Path(sys.argv[1]).resolve()
destination.mkdir(parents=True,exist_ok=False)
records=json.loads((report/'source-manifest.json').read_text())
for record in records:
    target=destination/record['successor']
    target.parent.mkdir(parents=True,exist_ok=True)
    shutil.copyfile(root/record['preimage'],target)
result=subprocess.run(['patch','--batch','-p1','-i',str(report/'successors.patch')],cwd=destination,capture_output=True,text=True)
if result.returncode:
    raise RuntimeError(result.stdout+result.stderr)
comparisons=[]
for record in records:
    replayed=destination/record['successor']
    expected=root/record['afterSnapshot']
    exact=replayed.read_bytes()==expected.read_bytes()
    comparisons.append({'file':record['successor'],'bytes':replayed.stat().st_size,'exact':exact})
    assert exact,record['successor']
print(json.dumps({'files':comparisons,'patchOutput':result.stdout,'stderr':result.stderr,'allSourceBytesExact':True},ensure_ascii=False,indent=2))
