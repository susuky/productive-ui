from pathlib import Path
import os, shutil, subprocess, json, re, urllib.request
from datetime import datetime, timezone
ROOT=Path('/home/nvidia/ping/productive-ui')
OUT=ROOT/'evidence/v08/release-integration-23'
OUT.mkdir(parents=True,exist_ok=True)
def fetch(url):
    with urllib.request.urlopen(url,timeout=20) as r:
        return r.status,r.read(),dict(r.headers)
def entry_paths(html):
    return list(dict.fromkeys(p for p in re.findall(r'(?:src|href)=["\']([^"\']+)["\']',html.decode()) if p.startswith('/') and not p.startswith('//')))
def assets(base,paths):
    observed=[]
    for path in paths:
        status,body,headers=fetch(base.rstrip('/')+path)
        observed.append({'path':path,'status':status,'bytes':len(body),'contentType':headers.get('Content-Type')})
    return observed
def atlas_pid():
    s=subprocess.check_output(['ss','-ltnp','sport = :3001'],text=True)
    m=re.search(r'pid=(\d+)',s)
    return int(m.group(1)) if m else None
a_build=Path('/tmp/atlas-v08/dist-iteration23-merged-release')
a_target=Path('/home/nvidia/ping/training-atlas/apps/web/dist')
a_docs=ROOT/'docs/cases/products/atlas/v08/iteration-23'
assert (a_docs/'release-metadata.json').is_file() and (a_build/'index.html').is_file()
a_pid=atlas_pid()
status,before,_=fetch('http://127.0.0.1:3001/')
(OUT/'atlas-served-before.html').write_bytes(before)
for source in a_build.iterdir():
    if source.name in ('index.html','sw.js'): continue
    dest=a_target/source.name
    if source.is_dir(): shutil.copytree(source,dest,dirs_exist_ok=True)
    else: shutil.copy2(source,dest)
for name in ('index.html','sw.js'):
    if not (a_build/name).exists(): continue
    temp=a_target/(name+'.iteration23-new')
    shutil.copy2(a_build/name,temp)
    os.replace(temp,a_target/name)
status,after,_=fetch('http://127.0.0.1:3001/')
(OUT/'atlas-served-after.html').write_bytes(after)
a_paths=entry_paths(after)
a_observed=assets('http://127.0.0.1:3001',a_paths+['/assets/'+p.name for p in (a_build/'assets').glob('Training-*.js')]+['/sw.js'])
a_result={'at':datetime.now(timezone.utc).isoformat(),'url':'http://127.0.0.1:3001/','build':str(a_build),'status':status,'entryAssets':a_paths,'candidateEntryAssets':entry_paths((a_build/'index.html').read_bytes()),'backendPidBefore':a_pid,'backendPidAfter':atlas_pid(),'oldAssetsRetained':True,'backendRestarted':False,'databaseWrites':False,'assets':a_observed}
assert a_result['entryAssets']==a_result['candidateEntryAssets'] and a_pid==a_result['backendPidAfter'] and a_pid and all(x['status']==200 for x in a_observed)
for dest in [OUT/'atlas-deployment.json',a_docs/'deployment.json']: dest.write_text(json.dumps(a_result,indent=2)+'\n')
container='kanso-kanso-1'
k_build=Path('/tmp/kanso-v08/dist-iteration22-merged-release')
k_docs=ROOT/'docs/cases/products/kanso/v08/iteration-22'
assert (k_docs/'release-metadata.json').is_file() and (k_build/'index.html').is_file()
def container_state():
    return json.loads(subprocess.check_output(['docker','inspect',container]))[0]
k_before=container_state()
status,before,_=fetch('http://127.0.0.1:4310/')
(OUT/'kanso-served-before.html').write_bytes(before)
for source in k_build.iterdir():
    if source.name in ('index.html','sw.js'): continue
    subprocess.run(['docker','cp',str(source)+('/.' if source.is_dir() else ''),container+':/app/dist/'+source.name],check=True,capture_output=True)
for name in ('index.html','sw.js'):
    if not (k_build/name).exists(): continue
    temp='/app/dist/'+name+'.iteration22-merged-new'
    subprocess.run(['docker','cp',str(k_build/name),container+':'+temp],check=True,capture_output=True)
    subprocess.run(['docker','exec','--user','0',container,'mv',temp,'/app/dist/'+name],check=True,capture_output=True)
k_after=container_state()
status,after,_=fetch('http://127.0.0.1:4310/')
(OUT/'kanso-served-after.html').write_bytes(after)
k_paths=entry_paths(after)
k_observed=assets('http://127.0.0.1:4310',k_paths+['/sw.js'])
k_result={'at':datetime.now(timezone.utc).isoformat(),'url':'http://127.0.0.1:4310/','build':str(k_build),'status':status,'entryAssets':k_paths,'candidateEntryAssets':entry_paths((k_build/'index.html').read_bytes()),'sameContainer':k_before['Id']==k_after['Id'],'samePid':k_before['State']['Pid']==k_after['State']['Pid'],'sameStartedAt':k_before['State']['StartedAt']==k_after['State']['StartedAt'],'sameEnvironment':k_before['Config']['Env']==k_after['Config']['Env'],'sameMounts':k_before['Mounts']==k_after['Mounts'],'oldAssetsRetained':True,'backendRestarted':False,'databaseWrites':False,'assets':k_observed}
assert k_result['entryAssets']==k_result['candidateEntryAssets'] and all(k_result[x] for x in ['sameContainer','samePid','sameStartedAt','sameEnvironment','sameMounts']) and all(x['status']==200 for x in k_observed)
for dest in [OUT/'kanso-deployment.json',k_docs/'deployment.json']: dest.write_text(json.dumps(k_result,indent=2)+'\n')
print(json.dumps({'atlas':a_result,'kanso':k_result},indent=2))
