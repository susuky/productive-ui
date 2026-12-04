from pathlib import Path
import subprocess,json,time,urllib.request,datetime
p=Path(__file__).parent
repo=Path('/home/nvidia/ping/kanso')
def command(argv):
 r=subprocess.run(argv,cwd=repo,capture_output=True,text=True)
 if r.returncode:raise RuntimeError(' '.join(argv)+' failed: '+r.stderr)
 return r.stdout.strip()
def container_state():
 cid=command(['docker','compose','ps','-q','kanso'])
 value=json.loads(command(['docker','inspect','--format','{"id":{{json .Id}},"state":{{json .State}},"mounts":{{json .Mounts}}}',cid]))
 return value
before=container_state()
public_env=json.loads(command(['docker','inspect','--format','{{json .Config.Env}}',before['id']]))
public_config={entry.split('=',1)[0]:entry.split('=',1)[1] for entry in public_env if entry.split('=',1)[0] in ['KANSO_PUBLIC_URL','KANSO_PUBLIC_PREVIEW_URL','KANSO_APP_ORIGIN']}
public_url=public_config.get('KANSO_PUBLIC_URL','')
assert public_url
print('PUBLIC_CONFIG '+json.dumps(public_config),flush=True)
mounts_before=[{k:m[k] for k in ['Type','Source','Destination','RW']} for m in before['mounts'] if m['Destination']=='/data']
with (p/'deployment.log').open('w') as log:
 for argv in [['docker','compose','build','kanso'],['docker','compose','up','-d','--no-deps','kanso']]:
  log.write('COMMAND '+' '.join(argv)+'\n');log.flush()
  print('RUNNING '+' '.join(argv),flush=True)
  r=subprocess.run(argv,cwd=repo,stdout=log,stderr=subprocess.STDOUT)
  log.write('EXIT '+str(r.returncode)+'\n');log.flush()
  if r.returncode:raise RuntimeError('Deployment command failed; inspect deployment.log')
health=None
for i in range(50):
 try:
  with urllib.request.urlopen('http://127.0.0.1:4310/api/health',timeout=3) as response:
   health={'status':response.status,'body':json.load(response)}
  after=container_state()
  if health['status']==200 and after['state'].get('Health',{}).get('Status')=='healthy':break
 except Exception:pass
 time.sleep(1)
else:raise RuntimeError('Service did not become healthy')
mounts_after=[{k:m[k] for k in ['Type','Source','Destination','RW']} for m in after['mounts'] if m['Destination']=='/data']
result={'completedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'port':4310,'health':health,'containerHealth':after['state']['Health']['Status'],'containerRecreated':before['id']!=after['id'],'dataMountUnchanged':mounts_before==mounts_after,'dataMount':mounts_after,'reviewBuild':'/tmp/kanso-v08/dist-iteration11','publicConfig':public_config}
assert result['dataMountUnchanged']
print('HEALTH '+json.dumps(result,ensure_ascii=False),flush=True)
r=subprocess.run(['node',str(p/'deployment-smoke.mjs'),public_url],cwd=repo,capture_output=True,text=True)
with (p/'deployment.log').open('a') as log:log.write('SMOKE\n'+r.stdout+r.stderr+'EXIT '+str(r.returncode)+'\n')
result['browserSmokePassed']=r.returncode==0
(p/'deployment-result.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print('SMOKE '+r.stdout+r.stderr,flush=True)
if r.returncode:raise RuntimeError('Deployment browser smoke failed')
print('DEPLOYMENT_COMPLETE',flush=True)
