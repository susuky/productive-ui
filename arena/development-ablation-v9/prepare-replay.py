#!/usr/bin/env python3
"""Prepare a preserved two-product development comparison."""
from pathlib import Path
import argparse,json,shutil
ROOT=Path(__file__).resolve().parent
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument("task",choices=["cue-desk","tool-loans","sql-workspaces"])
parser.add_argument("--output",required=True,type=Path)
args=parser.parse_args();dest=args.output.resolve()
if dest.exists():parser.error("Choose a new replay directory.")
dest.mkdir(parents=True)
shutil.copytree(ROOT/"inputs"/args.task/"product",dest/"original")
layout=ROOT/"review-layout"/args.task
for p in layout.iterdir():
 if p.is_dir():shutil.copytree(p,dest/p.name)
 else:shutil.copy2(p,dest/p.name)
shutil.copytree(ROOT/"judging"/args.task,dest/"judging")
shutil.copytree(ROOT/"reviews"/args.task,dest/"review")
mapping=json.loads((ROOT/"identity-reveal.json").read_text())
rows=sorted((r for r in mapping if r["task"]==args.task),key=lambda r:r["position"])
for row in rows:shutil.copytree(ROOT/"firsts"/row["id"]/"site",dest/row["alias"])
print(json.dumps({"output":str(dest),"task":args.task,"entries":[r["alias"]+"/index.html" for r in rows],"original":"original/index.html"}))
