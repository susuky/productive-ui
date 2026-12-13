#!/usr/bin/env python3
"""Prepare the original and repaired map with the recorded independent review."""
import argparse
from pathlib import Path
import shutil
source=Path(__file__).resolve().parent
study=source.parents[1]
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument("--output", required=True, type=Path)
args=parser.parse_args()
dest=args.output.resolve()
if dest.exists():
    parser.error("Choose a new output directory.")
dest.mkdir(parents=True)
for phase in ["before", "after"]:
    target=dest/phase/"map-rounds"
    target.mkdir(parents=True)
    shutil.copytree(study/"inputs/map-rounds",target/"original")
    product=study/"firsts/r12/site" if phase=="before" else source/"site"
    shutil.copytree(product,target/"V23")
for name in ["review","before-observations","after-observations"]:
    shutil.copytree(source/name,dest/name)
for name in ["REVIEW.md","rapid.cjs","comparison.json","run.json","before.log","after.log"]:
    shutil.copy2(source/name,dest/name)
print(dest)
print("Run from the repository root: node "+str(dest/"review/operate.cjs"))
print("Then node "+str(dest/"review/repeat.cjs"))
print("Then python3 -B "+str(dest/"review/compare.py"))
