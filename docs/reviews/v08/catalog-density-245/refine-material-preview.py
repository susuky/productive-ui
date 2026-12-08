from pathlib import Path
import json, shutil, subprocess, sys, difflib

ROOT=Path('/home/nvidia/ping/productive-ui')
D=ROOT/'docs/reviews/v08/catalog-density-245'
E=ROOT/'evidence/v08/catalog-density-245/materials'
W=ROOT/'.artifacts/catalog-materials-245'
E.mkdir(parents=True,exist_ok=True); W.mkdir(parents=True,exist_ok=True)
script=ROOT/'skills/productive-ui/scripts/design-catalog.py'
changes=['skills/productive-ui/scripts/material-system.py','skills/productive-ui/assets/production.css']
for rel in changes:
 p=E/'before-source'/rel;p.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(ROOT/rel,p)
inputs={}
for layout in ['split','stack']:
 src=ROOT/'.artifacts/ordinary-cold-242/skill-exercise'/('intent-'+layout+'.json')
 dest=E/('intent-'+layout+'.json');shutil.copyfile(src,dest);inputs[layout]=dest

runs=[]
def materialize(phase):
 for layout,intent in inputs.items():
  output=W/(phase+'-'+layout)
  args=[sys.executable,str(script),'materialize','--style','field-notes','--intent',str(intent),'--out',str(output)]
  r=subprocess.run(args,cwd=ROOT,text=True,capture_output=True)
  (E/(phase+'-'+layout+'.stdout')).write_text(r.stdout)
  (E/(phase+'-'+layout+'.stderr')).write_text(r.stderr)
  runs.append({'phase':phase,'layout':layout,'argv':args,'exitCode':r.returncode,'output':str(output.relative_to(ROOT))})
  if r.returncode:raise RuntimeError(r.stderr)
materialize('before')
p=ROOT/changes[0];s=p.read_text()
old='<div class="pui-workspace" data-layout="split">'
new='<div class="pui-workspace" data-layout="{layout}">'
assert s.count(old)==1
p.write_text(s.replace(old,new))
p=ROOT/changes[1];s=p.read_text()
old='  background: var(--color-selection); color: var(--color-selection-text); border-inline-start-color: var(--color-accent);'
new=old+'\n  --color-muted: var(--color-selection-text);'
assert s.count(old)==1
p.write_text(s.replace(old,new))
materialize('after')
patch=''
for rel in changes:
 patch+=''.join(difflib.unified_diff((E/'before-source'/rel).read_text().splitlines(True),(ROOT/rel).read_text().splitlines(True),fromfile='a/'+rel,tofile='b/'+rel))
(D/'material-preview.patch').write_text(patch)
(E/'generation-runs.json').write_text(json.dumps(runs,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'generationRuns':runs,'changed':changes},ensure_ascii=False))
