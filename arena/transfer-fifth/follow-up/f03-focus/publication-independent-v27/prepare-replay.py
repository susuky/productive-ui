#!/usr/bin/env python3
from pathlib import Path
import argparse,shutil,json
here=Path(__file__).resolve().parent
root=next(p for p in here.parents if (p/'arena/transfer-fifth/protocol.json').is_file())
parser=argparse.ArgumentParser(description='Prepare the original public v27 reviewer scripts at a new location.')
parser.add_argument('--output',required=True,type=Path)
a=parser.parse_args();dest=a.output.resolve()
if dest.exists():parser.error('Use a new directory.')
shutil.copytree(here,dest)
changed=[]
for p in dest.glob('*.cjs'):
 text=p.read_text();new=text.replace("'../../../docs'",repr(str(root/'docs')))
 if text!=new:p.write_text(new);changed.append(p.name)
p=dest/'cli.sh';text=p.read_text();p.write_text(text.replace('repo=$(cd ../../.. && pwd)','repo='+repr(str(root))))
(dest/'preparation.json').write_text(json.dumps({'original':str(here),'changedPaths':changed+['cli.sh'],'changes':'Only repository locations in copied replay scripts; original judgments and files unchanged.'},indent=2)+'\n')
print(dest)
