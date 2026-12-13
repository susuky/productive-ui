#!/usr/bin/env python3
"""Prepare a fresh replay of the Graphviz toolbar search correction."""
import argparse
from pathlib import Path
import shutil
source=Path(__file__).resolve().parent
study=source.parents[1]
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument("--output",required=True,type=Path)
args=parser.parse_args()
dest=args.output.resolve()
if dest.exists(): parser.error("Choose a new output directory.")
dest.mkdir(parents=True)
shutil.copytree(study/"firsts/g12/site",dest/"first/site")
shutil.copytree(source/"reviewed-v1/site",dest/"reviewed-v1/site")
review=dest/"independent";review.mkdir()
for name in ["local.cjs","search.cjs","typing.cjs","handoff.cjs","parse.py","cross.cjs"]:
    text=(source/"independent"/name).read_text()
    text=text.replace("'arena/transfer-sixth/firsts/g12/site'","path.resolve(__dirname,'../first/site')")
    (review/name).write_text(text)
shutil.copy2(source/"README.md",dest/"README.md")
print(dest)
