from pathlib import Path
import subprocess,json,urllib.request,re,datetime
r=Path('/home/nvidia/ping/productive-ui')
e=r/'evidence/v08'
p=subprocess.run(['python3','scripts/check.py'],cwd=r,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True)
for app in ['atlas-iteration-19','kanso-iteration-18']:
 (e/app/'repository-check.txt').write_text(p.stdout)
 (e/app/'repository-check.json').write_text(json.dumps({'at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'command':['python3','scripts/check.py'],'exit':p.returncode},indent=2))
print('Repository check:',p.returncode,p.stdout[-1500:])
d=subprocess.run(['docker','inspect','kanso-kanso-1'],stdout=subprocess.PIPE,stderr=subprocess.PIPE,text=True)
if d.returncode==0:
 a=json.loads(d.stdout)[0]
 private=Path('/tmp/daily-and-mature-fixes-18-q1kjfjqw/deployment-container-before.json');private.write_text(json.dumps(a))
 summary={'id':a['Id'],'image':a['Config']['Image'],'pid':a['State']['Pid'],'startedAt':a['State']['StartedAt'],'mounts':[{'source':v['Source'],'destination':v['Destination'],'mode':v.get('Mode')} for v in a.get('Mounts',[])]}
 (e/'kanso-iteration-18/deployment-before.json').write_text(json.dumps(summary,indent=2))
 print(json.dumps(summary))
 q=subprocess.run(['docker','exec','kanso-kanso-1','sh','-c','ls -ld /app/dist /app/dist/assets; ls /app/dist | head -12'],stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True);print(q.stdout)
else: print('docker inspect failed',d.stderr)
