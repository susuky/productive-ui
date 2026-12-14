#!/usr/bin/env python3
"""Copy one preserved product into an editable, locally buildable workspace."""
from pathlib import Path
import argparse, json, shlex, shutil
ROOT=Path(__file__).resolve().parent
mapping=json.loads((ROOT/'identity-reveal.json').read_text())
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('run',choices=[r['id'] for r in mapping])
parser.add_argument('--output',required=True,type=Path)
args=parser.parse_args()
row=next(r for r in mapping if r['id']==args.run)
dest=args.output.resolve()
if dest.exists():parser.error('Choose a new output directory.')
dest.mkdir(parents=True)
first=ROOT/'firsts'/args.run
shutil.copy2(ROOT/'inputs'/row['task']/'TASK.md',dest/'TASK.md')
shutil.copytree(ROOT/'inputs'/row['task'],dest/'input',ignore=shutil.ignore_patterns('node_modules','__pycache__'))
shutil.copy2(first/'delivery.json',dest/'FIRST_DELIVERY.json')
shutil.copy2(ROOT.parents[1]/'LICENSE',dest/'LICENSE-Productive-UI.txt')
commands=[]
if row['task']=='svg':
    item=json.loads((ROOT/'publication/editable-sources.json').read_text())['runs'][args.run]
    for relative in item['copyFromFirst']:
        source=first/relative;target=dest/relative
        target.parent.mkdir(parents=True,exist_ok=True)
        if source.is_dir():shutil.copytree(source,target,ignore=shutil.ignore_patterns('node_modules','__pycache__'))
        else:shutil.copy2(source,target)
    deps=dest/item['dependencyDirectory'];deps.mkdir(parents=True,exist_ok=True)
    shutil.copy2(ROOT/'publication/public-rebuild/package.json',deps/'package.json')
    commands=[['npm','install','--prefix',item['dependencyDirectory'],'--ignore-scripts','--package-lock=false','--no-audit','--no-fund'],item['buildArgv']]
    source_note='The original editable source and build recipe keep their recorded directory layout. The common dependency manifest restores the versions supplied to the builders. Run the following commands from this directory; the build writes site/.'
else:
    shutil.copytree(first/'site',dest/'site')
    source_note='Edit the HTML, CSS, JavaScript and original data in site/, then serve the workspace directly.'
fence=chr(96)*3
instructions='# Editable first submission '+args.run+'\n\nRead TASK.md for the original request and input/ for all starting data, original applications and supplied reference material. FIRST_DELIVERY.json contains the builder’s first report. Independent judgments and the unmodified submission remain in the study.\n\n'+source_note+'\n\n'
if commands:instructions+=fence+'sh\n'+'\n'.join(shlex.join(c) for c in commands)+'\n'+fence+'\n\n'
instructions+='Serve the workspace from this directory:\n\n'+fence+'sh\npython3 -m http.server 8000\n'+fence+'\n\nOpen http://localhost:8000/site/. Edit the copied source, rebuild when applicable, and keep your own output separate from the recorded first submission.\n\nThe study used Node 24.15.0 and Chromium 159.0.8154.6. ASCIIFlow and Source Code Pro retain their original licenses; Productive UI contributions are covered by LICENSE-Productive-UI.txt.\n'
(dest/'BUILD.md').write_text(instructions)
print(json.dumps({'run':args.run,'task':row['task'],'output':str(dest),'entry':'site/index.html','commands':commands},indent=2))
