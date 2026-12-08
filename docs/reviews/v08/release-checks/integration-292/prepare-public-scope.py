from pathlib import Path
import json,os
root=Path('/home/nvidia/ping/productive-ui');d=root/'docs/reviews/v08/release-checks/integration-292';e=root/'evidence/v08/release-checks/integration-292'
closed=[('shoe-refinement',281),('ordinary-refinement',284),('skill-refinement',285),('novice-cold',286),('actual-cold',287),('shoe-refinement',288),('cue-cold',289),('ordinary-cold',290),('shoe-cold',291),('export-diagnosis',293),('cue-refinement',295)]
roots=[root/p/'v08'/f'{name}-{number}' for name,number in closed for p in ['docs/reviews','evidence']]+[d,e]
files=set(json.loads((e/'scope278.json').read_text())['files'])
excluded=[]
blocked_dirs={'private','official-sources','chrome-profile','__pycache__','node_modules','.git'}
def eligible(p):
 rel=p.relative_to(root)
 if any(x in blocked_dirs for x in rel.parts):return False
 if p.name.endswith(('-trace.zip','.pyc')):return False
 if p.suffix in {'.sqlite','.sqlite3','.db'} or p.name in {'.env','Cookies','Login Data'}:return False
 return True
for base in roots:
 for current,dirs,names in os.walk(base):
  for name in list(dirs):
   if name in blocked_dirs:
    excluded.append(str((Path(current)/name).relative_to(root))+'/');dirs.remove(name)
  for name in names:
   p=Path(current)/name
   if eligible(p):files.add(str(p.relative_to(root)))
   else:excluded.append(str(p.relative_to(root)))
# Keep the official retrieval ledger; its separately downloaded README bodies remain research material.
files.add('evidence/v08/novice-cold-286/official-sources/index.json')
map284=json.loads((root/'docs/reviews/v08/ordinary-refinement-284/source-map.json').read_text())
for x in map284['changedFiles']:files.add(str(Path(x['path']).relative_to(x['path'].split('/')[0])))
files.update(['skills/productive-ui/SKILL.md','scripts/verify-demo.mjs','README.md','README.zh-TW.md','docs/llms.txt','docs/evidence/index.html','docs/reviews/v08/README.md','docs/reviews/v08/release-checks/integration-275/verify-public-native.py','evidence/v08/release-checks/integration-275/ci-observation-native-1.json','evidence/v08/release-checks/integration-275/ci-observation-native-2.json','evidence/v08/release-checks/integration-275/public-release-native-1.log','evidence/v08/release-checks/integration-275/public-release/qualified-native-1/verification.json'])
for p in (root/'evidence/v08/release-checks/integration-275/public-release/qualified-native-1').iterdir():
 if p.is_file() and 'robot' in p.name:files.add(str(p.relative_to(root)))
# These small publication records are part of this concrete release scope.
files.update(['docs/reviews/v08/release-checks/integration-292/README.md','evidence/v08/release-checks/integration-292/public-scope.json','evidence/v08/release-checks/integration-292/stage-paths.json'])
missing=sorted(p for p in files if not (root/p).is_file() and not p.endswith(('public-scope.json','stage-paths.json')))
if missing:raise RuntimeError('Missing publication inputs: '+repr(missing))
# Collapse only a completed directory whose every actual file is approved.
compression_roots=roots+[root/'docs/reviews/v08/actual-refinement-278',root/'evidence/v08/actual-refinement-278']
paths=set(files)
def compact(base):
 if base.name in blocked_dirs:return []
 actual=[]
 for current,dirs,names in os.walk(base):
  for name in list(dirs):
   if name in blocked_dirs:
    actual.append(str((Path(current)/name/'__excluded__').relative_to(root)));dirs.remove(name)
  actual.extend(str((Path(current)/name).relative_to(root)) for name in names)
 if actual and all(x in files for x in actual):return [str(base.relative_to(root))]
 result=[]
 for p in base.iterdir():
  if p.is_dir():result.extend(compact(p))
  elif str(p.relative_to(root)) in files:result.append(str(p.relative_to(root)))
 return result
for base in compression_roots:
 covered={p for p in paths if p.startswith(str(base.relative_to(root))+'/')}
 paths.difference_update(covered);paths.update(compact(base))
paths.update(['evidence/v08/release-checks/integration-292/public-scope.json','evidence/v08/release-checks/integration-292/stage-paths.json','evidence/v08/novice-cold-286/official-sources/index.json'])
summary={'files':sorted(files),'excluded':sorted(set(excluded)),'closedCases':[f'{n}-{i}'for n,i in closed],'bytes':sum((root/p).stat().st_size for p in files if (root/p).is_file()),'stagingPaths':len(paths),'formalApplicationsWritten':False,'scope':'Completed sources, full native inputs and outputs, original before/after captures, sealed judgments and first failures. Active work300/294/297 and formal app repositories are outside this publication.'}
(e/'public-scope.json').write_text(json.dumps(summary,indent=2,ensure_ascii=False)+'\n')
(e/'stage-paths.json').write_text(json.dumps(sorted(paths),indent=2)+'\n')
print(json.dumps({'files':len(files),'bytes':summary['bytes'],'stagingPaths':len(paths),'excluded':len(summary['excluded'])}))
