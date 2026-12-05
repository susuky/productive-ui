from pathlib import Path
import os, shutil, subprocess, json, re, urllib.request, datetime
root=Path('/home/nvidia/ping/productive-ui')
docs=root/'docs/cases/products/atlas/v08/iteration-20'
evidence=root/'evidence/v08/atlas-iteration-20'
build=Path('/tmp/atlas-v08/dist-iteration20-release')
target=Path('/home/nvidia/ping/training-atlas/apps/web/dist')
base='http://127.0.0.1:3001/'
def request(path):
 with urllib.request.urlopen(base.rstrip('/')+path,timeout=20) as response:
  return response.status,response.read(),dict(response.headers)
def pid():
 result=subprocess.run(['ss','-ltnp','sport = :3001'],capture_output=True,text=True)
 found=re.search(r'pid=(\d+)',result.stdout)
 return int(found.group(1)) if found else None
freeze=json.loads((docs/'freeze.json').read_text())
before_pid=pid()
status,before,_=request('/')
(evidence/'served-before.html').write_bytes(before)
for source in build.iterdir():
 if source.name in ('index.html','sw.js'): continue
 destination=target/source.name
 if source.is_dir(): shutil.copytree(source,destination,dirs_exist_ok=True)
 else: shutil.copy2(source,destination)
for name in ('index.html','sw.js'):
 if not (build/name).exists():continue
 temporary=target/(name+'.iteration20-new')
 shutil.copy2(build/name,temporary)
 os.replace(temporary,target/name)
status,html,_=request('/')
(evidence/'served-after.html').write_bytes(html)
paths=re.findall(r'(?:src|href)=["\']([^"\']+)["\']',html.decode())
paths=[path for path in paths if path.startswith('/') and not path.startswith('//')]
paths += ['/assets/'+p.name for p in (build/'assets').glob('Training-*.js')]
paths += ['/sw.js']
assets=[]
for path in dict.fromkeys(paths):
 code,body,headers=request(path)
 local=build/path.lstrip('/')
 assets.append({'path':path,'status':code,'bytes':len(body),'contentType':headers.get('Content-Type'),'matchesBuiltBytes':local.is_file() and body==local.read_bytes()})
result={'at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'freezeAt':freeze['frozenAt'],'url':base,'status':status,'build':str(build),'frontendRoot':str(target),'entryMatchesBuiltFile':html==(build/'index.html').read_bytes(),'backendPidBefore':before_pid,'backendPidAfter':pid(),'oldAssetsRetained':True,'databaseChanged':False,'backendRestarted':False,'assets':assets}
(evidence/'deployment.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
(docs/'deployment.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(result,ensure_ascii=False))
assert result['entryMatchesBuiltFile']
assert before_pid and before_pid==result['backendPidAfter']
assert all(asset['status']==200 and asset['matchesBuiltBytes'] for asset in assets)
