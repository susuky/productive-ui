from pathlib import Path
import os,shutil,subprocess,json,re,urllib.request,datetime
root=Path('/home/nvidia/ping/productive-ui');ev=root/'evidence/v08'
def request(url):
 with urllib.request.urlopen(url,timeout=20) as response:return response.status,response.read(),dict(response.headers)
def listening_pid(port):
 p=subprocess.run(['ss','-ltnp','sport = :'+str(port)],capture_output=True,text=True)
 found=re.search(r'pid=(\d+)',p.stdout)
 return int(found.group(1)) if found else None
def assets(base,html,build,extra):
 paths=re.findall(r'(?:src|href)=["\']([^"\']+)["\']',html)
 paths=[p for p in paths if p.startswith('/') and not p.startswith('//')]
 paths += ['/assets/'+p.name for pattern in extra for p in (build/'assets').glob(pattern)]
 paths += ['/sw.js']
 result=[]
 for path in dict.fromkeys(paths):
  status,body,headers=request(base.rstrip('/')+path);result.append({'path':path,'status':status,'bytes':len(body),'type':headers.get('Content-Type')})
 return result
atlas=Path('/tmp/atlas-v08/dist-iteration19-final');target=Path('/home/nvidia/ping/training-atlas/apps/web/dist')
ae=ev/'atlas-iteration-19';ke=ev/'kanso-iteration-18'
atlas_pid=listening_pid(3001);status,html,_=request('http://127.0.0.1:3001/')
(ae/'served-before.html').write_bytes(html)
for source in atlas.iterdir():
 if source.name in ('index.html','sw.js'):continue
 dest=target/source.name
 if source.is_dir():shutil.copytree(source,dest,dirs_exist_ok=True)
 else:shutil.copy2(source,dest)
for name in ['index.html','sw.js']:
 if not (atlas/name).exists():continue
 temp=target/(name+'.iteration19-new');shutil.copy2(atlas/name,temp);os.replace(temp,target/name)
status,html,_=request('http://127.0.0.1:3001/');(ae/'served-after.html').write_bytes(html)
ar={'at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'url':'http://127.0.0.1:3001/','status':status,'build':str(atlas),'frontendRoot':str(target),'entryMatchesBuiltFile':html==(atlas/'index.html').read_bytes(),'backendPidBefore':atlas_pid,'backendPidAfter':listening_pid(3001),'oldAssetsRetained':True,'assets':assets('http://127.0.0.1:3001/',html.decode(),atlas,['Training-*.js','Journal-*.js'])}
(ae/'deployment.json').write_text(json.dumps(ar,indent=2)+'\n');print('Atlas',json.dumps(ar))
kanso=Path('/tmp/kanso-v08/dist-iteration18-final');container='kanso-kanso-1'
status,html,_=request('http://127.0.0.1:4310/');(ke/'served-before.html').write_bytes(html)
for source in kanso.iterdir():
 if source.name in ('index.html','sw.js'):continue
 src=str(source)+('/.' if source.is_dir() else '')
 subprocess.run(['docker','cp',src,container+':/app/dist/'+source.name],check=True,stdout=subprocess.PIPE,stderr=subprocess.PIPE)
for name in ['index.html','sw.js']:
 if not (kanso/name).exists():continue
 temp='/app/dist/'+name+'.iteration18-new'
 subprocess.run(['docker','cp',str(kanso/name),container+':'+temp],check=True,stdout=subprocess.PIPE,stderr=subprocess.PIPE)
 subprocess.run(['docker','exec','--user','0',container,'mv',temp,'/app/dist/'+name],check=True,stdout=subprocess.PIPE,stderr=subprocess.PIPE)
before=json.loads(Path('/tmp/daily-and-mature-fixes-18-q1kjfjqw/deployment-container-before.json').read_text())
after=json.loads(subprocess.check_output(['docker','inspect',container]))[0]
status,html,_=request('http://127.0.0.1:4310/');(ke/'served-after.html').write_bytes(html)
kr={'at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'url':'http://127.0.0.1:4310/','status':status,'build':str(kanso),'frontendRoot':'kanso-kanso-1:/app/dist','entryMatchesBuiltFile':html==(kanso/'index.html').read_bytes(),'sameContainer':before['Id']==after['Id'],'samePid':before['State']['Pid']==after['State']['Pid'],'sameStartedAt':before['State']['StartedAt']==after['State']['StartedAt'],'sameEnvironment':before['Config']['Env']==after['Config']['Env'],'sameMounts':before['Mounts']==after['Mounts'],'oldAssetsRetained':True,'assets':assets('http://127.0.0.1:4310/',html.decode(),kanso,['CanvasEditor-*.js'])}
(ke/'deployment.json').write_text(json.dumps(kr,indent=2)+'\n');print('Kanso',json.dumps(kr))
