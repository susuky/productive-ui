#!/usr/bin/env python3
"""Prepare a fresh copy of the disclosed development pilot for local replay."""
from pathlib import Path
import argparse,json,shutil
root=Path(__file__).resolve().parent
repo=root.parents[1]
protocol=json.loads((root/'pilot/protocol.json').read_text())
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('task',choices=protocol['tasks'])
parser.add_argument('--output',required=True,type=Path)
args=parser.parse_args()
out=args.output.resolve()
if out.exists():parser.error('Use a new output directory.')
out.mkdir(parents=True)
shutil.copytree(repo/'arena/transfer-third/inputs'/args.task,out/'input')
for p in (root/'pilot/judging'/args.task).iterdir():
 if p.is_file():shutil.copy2(p,out/p.name)
identity=json.loads((root/'identity-reveal.json').read_text())
for row in identity['mapping']:
 if row['task']==args.task:
  shutil.copytree((root/row['source']).resolve(),out/row['alias'])
for p in (root/'pilot/reviews'/args.task).rglob('*'):
 if p.is_file() and p.suffix in {'.py','.cjs','.mjs','.sh'}:
  dest=out/'review'/p.relative_to(root/'pilot/reviews'/args.task)
  dest.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(p,dest)
print(out)
print('Recorded judgments and downloads remain in '+str(root/'pilot/reviews'/args.task))
print('Run the review scripts from the new output directory. Install Playwright in the repository if needed.')
