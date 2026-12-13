#!/usr/bin/env python3
"""Prepare the preserved follow-up scripts in a new disposable directory."""
import argparse,json,shutil
from pathlib import Path
parser=argparse.ArgumentParser()
parser.add_argument('--output',required=True,type=Path)
args=parser.parse_args()
source=Path(__file__).resolve().parent
target=args.output.resolve()
target.mkdir(parents=True,exist_ok=False)
for path in source.glob('*.cjs'):
 shutil.copy2(path,target/path.name)
common=target/'common.cjs'
before="path.resolve(__dirname,'../../../../arena/transfer-third')"
text=common.read_text()
assert before in text
common.write_text(text.replace(before,"path.resolve("+json.dumps(str(source.parent))+")"))
print("Original evidence retained in "+str(source))
print("Run in "+str(target))
print("node json.cjs; node retry.cjs; node room.cjs; node kitchen.cjs")
