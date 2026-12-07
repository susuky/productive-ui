from pathlib import Path
import re,json,subprocess,datetime
from urllib.parse import urlsplit,unquote
r=Path('/home/nvidia/ping/productive-ui');e=r/'evidence/v08/release-checks/integration-181'
checks={'at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'syntax':[],'links':[],'serviceWorkerAssets':[]}
paths=['docs/demo/demo.js','docs/demo/sw.js','docs/studies/plain-brief-photography/app.js','docs/studies/plain-brief-photography/sw.js']
paths += [str(p.relative_to(r)) for p in (r/'.artifacts/release-integration-181/bookshop14-portable/extracted').glob('*.js')]
for f in paths:
 p=subprocess.run(['node','--check',f],cwd=r,text=True,capture_output=True);checks['syntax'].append({'file':f,'exit':p.returncode,'stdout':p.stdout,'stderr':p.stderr})
for f in ['docs/demo/index.html','docs/studies/plain-brief-photography/index.html','docs/work/index.html','docs/studies/plain-brief-bookshop/index.html']:
 for ref in re.findall(r'(?:href|src)=["\']([^"\']+)["\']',(r/f).read_text()):
  u=urlsplit(ref)
  if u.scheme or u.netloc or not u.path or u.path.startswith('/'):continue
  target=(r/f).parent/unquote(u.path);checks['links'].append({'file':f,'ref':ref,'exists':target.exists()})
for f in ['docs/demo/sw.js','docs/studies/plain-brief-photography/sw.js','.artifacts/release-integration-181/bookshop14-portable/extracted/sw.js']:
 block=re.search(r'(?:const|let)\s+(?:ASSETS|FILES)\s*=\s*(\[[\s\S]*?\])',(r/f).read_text())
 assert block,f
 for ref in re.findall(r'["\']([^"\']+)["\']',block.group(1)):
  target=(r/f).parent/unquote(urlsplit(ref).path);checks['serviceWorkerAssets'].append({'file':f,'ref':ref,'exists':target.exists()})
p=subprocess.run(['python3','scripts/check.py'],cwd=r,text=True,capture_output=True)
checks['repository']={'exit':p.returncode,'stdout':p.stdout,'stderr':p.stderr}
checks['df']=subprocess.check_output(['df','-P','/'],text=True)
checks['passed']=all(x['exit']==0 for x in checks['syntax']) and all(x['exists'] for k in ['links','serviceWorkerAssets'] for x in checks[k]) and p.returncode==0
(e/'checks.json').write_text(json.dumps(checks,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'passed':checks['passed'],'syntax':len(checks['syntax']),'links':len(checks['links']),'assets':len(checks['serviceWorkerAssets']),'repository':checks['repository'],'missing':[x for k in ['links','serviceWorkerAssets'] for x in checks[k] if not x['exists']],'df':checks['df']},ensure_ascii=False))
assert checks['passed']
