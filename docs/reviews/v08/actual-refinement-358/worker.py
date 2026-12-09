import sys,json,traceback,pathlib,os,subprocess,time,shutil,signal
ROOT=pathlib.Path('/home/nvidia/ping/productive-ui')
DOC=ROOT/'docs/reviews/v08/actual-refinement-358'
EVID=ROOT/'evidence/v08/actual-refinement-358'
ART=ROOT/'.artifacts/actual-refinement-358'
for p in (DOC,EVID,ART): p.mkdir(parents=True,exist_ok=True)
events=EVID/'worker-events.jsonl'
def emit(kind,data):
 r={'time':time.time(),'kind':kind,'data':data}
 print(json.dumps(r,ensure_ascii=False,default=str),flush=True)
 with events.open('a') as f:f.write(json.dumps(r,ensure_ascii=False,default=str)+'\n')
def read(p):return pathlib.Path(p).read_text()
def save(p,s):
 p=pathlib.Path(p)
 if not any(p.is_relative_to(q) for q in (DOC,EVID,ART)):raise ValueError('outside owned paths')
 p.parent.mkdir(parents=True,exist_ok=True)
 p.write_text(s)
def run(argv,cwd=None,timeout=60):
 r=subprocess.run(argv,cwd=cwd,capture_output=True,text=True,timeout=timeout)
 return {'argv':argv,'returncode':r.returncode,'stdout':r.stdout,'stderr':r.stderr}
emit('ready',{'pid':os.getpid(),'root':str(ROOT)})
for line in sys.stdin:
 try:
  req=json.loads(line)
  if req.get('op')=='close':
   emit('closed',{'id':req.get('id'),'pid':os.getpid()});break
  emit('start',{'id':req.get('id')})
  exec(compile(req['code'],f"<request {req.get('id')}>",'exec'),globals())
  emit('done',{'id':req.get('id')})
 except BaseException as ex:emit('error',{'id':req.get('id'),'error':repr(ex),'traceback':traceback.format_exc()})
