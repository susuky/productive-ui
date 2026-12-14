#!/usr/bin/env python3
"""Prepare a separately reviewed correction from the preserved first source."""
from pathlib import Path
import argparse, json, subprocess, sys
ROOT=Path(__file__).resolve().parent
rows=json.loads((ROOT/'follow-up/manifest.json').read_text())['rows']
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('run',choices=[r['id'] for r in rows])
parser.add_argument('--output',required=True,type=Path)
args=parser.parse_args()
row=next(r for r in rows if r['id']==args.run)
dest=args.output.resolve()
subprocess.run([sys.executable,str(ROOT/'prepare-editable.py'),args.run,'--output',str(dest)],check=True)
subprocess.run(['patch','--batch','-p1','-i',str(ROOT/row['patch'])],cwd=dest/row['sourceDirectory'],check=True)
note='# Independently reviewed correction '+args.run+'\n\nThis workspace applies the separately reviewed correction to the preserved first source. The original first submission, judgments and release decision remain in the study. BUILD.md contains the dependency and build commands for this complete source.\n\nReview: https://github.com/susuky/productive-ui/blob/main/arena/transfer-ninth/'+row['review']+'\n\nFull observations, earlier failures and review scripts: https://github.com/susuky/productive-ui/blob/main/arena/transfer-ninth/'+row['archive']+'\n'
(dest/'CORRECTION.md').write_text(note)
print(json.dumps({'run':args.run,'output':str(dest),'correction':row['patch'],'review':row['review'],'build':'BUILD.md'},indent=2))
