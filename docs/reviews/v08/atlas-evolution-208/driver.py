import sys,json,time,traceback,subprocess,os,pathlib,atexit
from datetime import datetime,timezone
ROOT=pathlib.Path('/home/nvidia/ping/productive-ui')
ART=ROOT/'.artifacts/atlas-evolution-208'
EV=ROOT/'evidence/v08/atlas-evolution-208'
DOC=ROOT/'docs/reviews/v08/atlas-evolution-208'
for p in [ART,EV,DOC]:p.mkdir(parents=True,exist_ok=True)
def run(argv,cwd=ROOT,timeout=60):
 r=subprocess.run(argv,cwd=cwd,text=True,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,timeout=timeout)
 print(r.stdout,flush=True);print('EXIT',r.returncode,flush=True);return r
def event(kind,**data):
 v={'time':datetime.now(timezone.utc).isoformat(),'kind':kind,**data}
 with (EV/'events.jsonl').open('a') as f:f.write(json.dumps(v,ensure_ascii=False,default=str)+'\n')
 return v
print('ATLAS208_DRIVER_READY',flush=True)
for line in sys.stdin:
 try:
  q=json.loads(line);rid=q['id'];event('command',id=rid,code=q.get('code',''))
  if q.get('op')=='quit':print('DONE '+rid,flush=True);break
  exec(q['code'],globals());event('complete',id=rid);print('DONE '+rid,flush=True)
 except Exception:
  error=traceback.format_exc();print(error,flush=True);event('failure',id=locals().get('rid'),error=error)
  with (EV/'failures.log').open('a') as f:f.write(error+'\n')
  print('FAILED '+str(locals().get('rid')),flush=True)
