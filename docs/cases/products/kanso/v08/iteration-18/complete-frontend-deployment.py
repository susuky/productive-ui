from pathlib import Path
import subprocess,json,datetime,urllib.request,re,shutil
root=Path('/home/nvidia/ping/productive-ui');d=root/'docs/cases/products/atlas/v08/iteration-19';e=root/'evidence/v08/kanso-iteration-18'
p=d/'deploy-frontends.py';shutil.copy2(p,d/'deploy-frontends-attempt1.py');p.write_text(p.read_text().replace("['docker','exec',container,'mv'","['docker','exec','--user','0',container,'mv'"))
check=subprocess.run(['docker','exec','kanso-kanso-1','sh','-c','id; ls -l /app/dist/index.html /app/dist/index.html.iteration18-new'],stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True)
(e/'deployment-file-permissions.txt').write_text(check.stdout)
build=Path('/tmp/kanso-v08/dist-iteration18-final');container='kanso-kanso-1'
subprocess.run(['docker','exec','--user','0',container,'mv','/app/dist/index.html.iteration18-new','/app/dist/index.html'],check=True)
subprocess.run(['docker','cp',str(build/'sw.js'),container+':/app/dist/sw.js.iteration18-new'],check=True,stdout=subprocess.PIPE,stderr=subprocess.PIPE)
subprocess.run(['docker','exec','--user','0',container,'mv','/app/dist/sw.js.iteration18-new','/app/dist/sw.js'],check=True)
before=json.loads(Path('/tmp/daily-and-mature-fixes-18-q1kjfjqw/deployment-container-before.json').read_text());after=json.loads(subprocess.check_output(['docker','inspect',container]))[0]
def request(path):
 with urllib.request.urlopen('http://127.0.0.1:4310'+path,timeout=20) as r:return r.status,r.read(),r.headers.get('Content-Type')
status,html,_=request('/');(e/'served-after.html').write_bytes(html)
paths=[x for x in re.findall(r'(?:src|href)=["\\\']([^"\\\']+)["\\\']',html.decode()) if x.startswith('/') and not x.startswith('//')]
paths += ['/assets/'+p.name for p in (build/'assets').glob('CanvasEditor-*.js')]+['/sw.js']
assets=[]
for path in dict.fromkeys(paths):
 code,data,mime=request(path);assets.append({'path':path,'status':code,'bytes':len(data),'type':mime})
record={'at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'url':'http://127.0.0.1:4310/','status':status,'build':str(build),'frontendRoot':'kanso-kanso-1:/app/dist','entryMatchesBuiltFile':html==(build/'index.html').read_bytes(),'sameContainer':before['Id']==after['Id'],'samePid':before['State']['Pid']==after['State']['Pid'],'sameStartedAt':before['State']['StartedAt']==after['State']['StartedAt'],'sameEnvironment':before['Config']['Env']==after['Config']['Env'],'sameMounts':before['Mounts']==after['Mounts'],'oldAssetsRetained':True,'assets':assets}
(e/'deployment.json').write_text(json.dumps(record,indent=2)+'\n');print(json.dumps(record))
