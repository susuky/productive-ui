#!/usr/bin/env python3
"""Prepare the recorded Arena navigation against its preserved page assets."""
from pathlib import Path
import argparse,json,shutil,lzma
HERE=Path(__file__).resolve().parent
ROOT=next(p for p in HERE.parents if (p/'scripts/arena-run.mjs').is_file())
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--output',type=Path,required=True)
parser.add_argument('--case',choices=['navigation','defaults','heading'],default='navigation')
args=parser.parse_args();out=args.output.resolve()
if out.exists():parser.error('Choose a new output directory.')
out.mkdir(parents=True)
source=HERE/{'navigation':'navigation-repair','defaults':'default-selection-repair','heading':'heading-focus-repair'}[args.case]
for name in ['before-index.html','before-arena.js','before-arena.css','candidate-index.html','candidate-arena.js','candidate-arena.css']:
 shutil.copy2(source/name,out/name)
(out/'recorded-data.js').write_bytes(lzma.decompress((HERE/'recorded-data.js.xz').read_bytes()))
sequence='defaults.cjs' if args.case=='defaults' else 'verify.cjs'
names=[sequence]+(['routing.cjs'] if (source/'routing.cjs').exists() else [])
for name in names:
 text=(source/name).read_text()
 text=text.replace("'/home/nvidia/ping/productive-ui'",json.dumps(str(ROOT)))
 text=text.replace("path.resolve(__dirname,'../../..')",json.dumps(str(ROOT)))
 if args.case=='heading' and name=='verify.cjs':
  old="for(const n of ['arena.js','arena.css'])"
  new="if(u.pathname==='/arena/data.js')f=path.join(__dirname,'recorded-data.js');"+old
 elif name=='verify.cjs':
  old="if(req.url.split('?')[0]==='/arena/arena.js')f=source;"
  new="if(req.url.split('?')[0]==='/arena/data.js')f=path.join(__dirname,'recorded-data.js');else "+old
 elif name=='defaults.cjs':
  old="if(u.pathname==='/arena/arena.js')f=path.join(__dirname,label.startsWith('before')?'before-arena.js':'candidate-arena.js');"
  new="const prefix=label.startsWith('before')?'before':'candidate';if(u.pathname==='/arena/data.js')f=path.join(__dirname,'recorded-data.js');if(['/arena/','/arena/index.html'].includes(u.pathname))f=path.join(__dirname,prefix+'-index.html');if(u.pathname==='/arena/arena.css')f=path.join(__dirname,prefix+'-arena.css');"+old
 else:
  old="if(url.pathname==='/arena/arena.js')f=path.join(__dirname,'candidate-arena.js');"
  new="if(url.pathname==='/arena/data.js')f=path.join(__dirname,'recorded-data.js');"+old
 if old not in text:raise RuntimeError(name+' has a different recorded server declaration')
 (out/name).write_text(text.replace(old,new))
routing_command='    node routing.cjs routing-replay' if 'routing.cjs' in names else ''
(out/'README.md').write_text(f"""# Recorded Arena {args.case}

The original scripts and observations remain in publication/navigation. These copies change source paths and serve the recorded data and before/candidate assets. Other public files come from this checkout.

With ROOT set to the repository root and its Node dependencies installed:

    export NODE_PATH="$ROOT/node_modules"
    node {sequence} before-replay
    node {sequence} after-replay
{routing_command}

The before sequence retains its original failed observations. Read the result JSON files. If needed, set the recorded browser executable to the local installed Chromium while retaining the product and actions.
""")
print(json.dumps(dict(output=str(out),source=source.name,changes='Copied paths and recorded assets only. Original actions and observations are unchanged.')))
