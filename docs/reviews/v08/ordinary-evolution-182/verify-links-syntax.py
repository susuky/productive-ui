from pathlib import Path
import re,json,subprocess,datetime
from urllib.parse import urlsplit,unquote
R=Path('/home/nvidia/ping/productive-ui');E=R/'evidence/v08/ordinary-evolution-182';D=R/'docs/reviews/v08/ordinary-evolution-182'
b=R/'docs/studies/plain-brief-photography/refinement-17';a=R/'docs/studies/plain-brief-photography/refinement-18';c=R/'docs/studies/plain-brief-photography'
checks={'at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'syntax':[],'links':[],'workerAssets':[],'source':[]}
for name in ['evolution.css','owner-config.js','app.js','offline.js','index.html','credits.html','sw.js']:
 same17=(b/name).read_bytes()==(E/'source-before'/name).read_bytes();same18=(a/name).read_bytes()==(E/'source-after'/name).read_bytes();canonical=(c/name).read_bytes()==(E/'canonical-after'/str((c/name).relative_to(R))).read_bytes()
 checks['source'].append({'file':name,'frozen17Unchanged':same17,'frozen18Unchanged':same18,'canonicalMatchesPostimage':canonical})
 assert same17 and same18 and canonical
 if name.endswith('.js'):
  for folder in [a,c]:
   p=subprocess.run(['node','--check',str(folder/name)],cwd=R,text=True,capture_output=True);checks['syntax'].append({'file':str((folder/name).relative_to(R)),'exit':p.returncode,'stdout':p.stdout,'stderr':p.stderr})
for file in [a/'index.html',c/'index.html',R/'docs/work/index.html']:
 for ref in re.findall(r'(?:href|src)=["\']([^"\']+)["\']',file.read_text()):
  u=urlsplit(ref)
  if u.scheme or u.netloc or not u.path or u.path.startswith('/'):continue
  target=file.parent/unquote(u.path);checks['links'].append({'file':str(file.relative_to(R)),'ref':ref,'exists':target.exists()})
for file in [a/'sw.js',c/'sw.js']:
 block=re.search(r'const\s+FILES\s*=\s*(\[[\s\S]*?\])',file.read_text());assert block
 for ref in re.findall(r'["\']([^"\']+)["\']',block.group(1)):
  target=file.parent/unquote(urlsplit(ref).path);checks['workerAssets'].append({'file':str(file.relative_to(R)),'ref':ref,'exists':target.exists()})
p=subprocess.run(['python3','scripts/check.py'],cwd=R,text=True,capture_output=True);checks['repository']={'exit':p.returncode,'stdout':p.stdout,'stderr':p.stderr}
checks['publicImageBytesEqual']=(R/'docs/work/assets/manri18.jpg').read_bytes()==(E/'screens/after18-final-home-1440.jpg').read_bytes()
checks['df']=subprocess.check_output(['df','-P','/'],text=True);assert int(checks['df'].splitlines()[1].split()[4].strip('%'))<80
checks['passed']=all(x['exit']==0 for x in checks['syntax'])and all(x['exists']for k in ['links','workerAssets']for x in checks[k])and p.returncode==0 and checks['publicImageBytesEqual']
(E/'checks.json').write_text(json.dumps(checks,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'passed':checks['passed'],'syntax':len(checks['syntax']),'links':len(checks['links']),'workerAssets':len(checks['workerAssets']),'sourceFiles':len(checks['source']),'repositoryExit':p.returncode,'repositorySummary':p.stdout.splitlines()[:2],'missing':[x for k in ['links','workerAssets']for x in checks[k]if not x['exists']],'df':checks['df']},ensure_ascii=False))
assert checks['passed']
