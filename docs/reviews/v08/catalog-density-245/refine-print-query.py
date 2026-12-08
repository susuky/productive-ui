from pathlib import Path
import json,subprocess,sys,difflib
R=Path('/home/nvidia/ping/productive-ui');E=R/'evidence/v08/catalog-density-245/print-workbench';E.mkdir(parents=True,exist_ok=True)
P=R/'skills/productive-ui/data/design-catalog.json';before=P.read_text();(E/'before-catalog.json').write_text(before)
queries=[['print','production','workbench'],['operations','compact'],['editorial','--density','airy']]
results=[]
def run(phase):
 for i,query in enumerate(queries):
  args=[sys.executable,str(R/'skills/productive-ui/scripts/design-catalog.py'),'search',*query]
  p=subprocess.run(args,cwd=R,text=True,capture_output=True)
  (E/f'{phase}-{i}.json').write_text(p.stdout);(E/f'{phase}-{i}.stderr').write_text(p.stderr)
  results.append({'phase':phase,'query':query,'exitCode':p.returncode,'output':f'{phase}-{i}.json'})
  if p.returncode:raise RuntimeError(p.stderr)
run('before')
data=json.loads(before)
for entry in data['entries']:
 additions={'ink-lab':['print','production','workbench'],'carbon-workshop':['production','workbench'],'signal-red':['print']}.get(entry['id'],[])
 entry['keywords']+= [word for word in additions if word not in entry['keywords']]
P.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
run('after')
(E/'runs.json').write_text(json.dumps(results,ensure_ascii=False,indent=2)+'\n')
(R/'docs/reviews/v08/catalog-density-245/print-workbench.patch').write_text(''.join(difflib.unified_diff(before.splitlines(True),P.read_text().splitlines(True),fromfile='a/skills/productive-ui/data/design-catalog.json',tofile='b/skills/productive-ui/data/design-catalog.json')))
print(json.dumps(results,ensure_ascii=False))
