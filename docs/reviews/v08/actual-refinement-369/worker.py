#!/usr/bin/env python3
import json,os,sys,subprocess,signal,time,traceback
from pathlib import Path
BASE=Path('/home/nvidia/ping/productive-ui')
OWN=BASE/'.artifacts/actual-refinement-369'
EV=BASE/'evidence/v08/actual-refinement-369'
DOC=BASE/'docs/reviews/v08/actual-refinement-369'
EV.mkdir(parents=True,exist_ok=True)
children={}
def start(name,argv,env=None,cwd=BASE):
    if name in children and children[name]['p'].poll() is None:raise RuntimeError('Already running '+name)
    out=EV/(name+'.stdout.log');err=EV/(name+'.stderr.log')
    log=out.open('a');error=err.open('a')
    p=subprocess.Popen(argv,cwd=cwd,env={**os.environ,**(env or {})},stdin=subprocess.PIPE,stdout=log,stderr=error,text=True,start_new_session=True)
    children[name]={'p':p,'out':out,'err':err,'cursor':out.stat().st_size,'handles':[log,error]}
    (EV/'private').mkdir(exist_ok=True)
    with (EV/'private/owned-processes.jsonl').open('a') as f:f.write(json.dumps({'name':name,'pid':p.pid,'argv':argv})+'\n')
    return {'name':name,'pid':p.pid}
def stop(name):
    c=children[name];p=c['p']
    if p.poll() is None:
        os.killpg(p.pid,signal.SIGTERM)
        try:p.wait(timeout=10)
        except subprocess.TimeoutExpired:os.killpg(p.pid,signal.SIGKILL);p.wait()
    return {'name':name,'pid':p.pid,'exit':p.returncode}
def read(name):
    c=children[name]
    with c['out'].open() as f:f.seek(c['cursor']);s=f.read();c['cursor']=f.tell()
    return {'name':name,'pid':c['p'].pid,'exit':c['p'].poll(),'output':s}
def browser(name,id,code=None,stop_browser=False,timeout=60):
    c=children[name];p=c['p'];q={'id':id,'code':code} if not stop_browser else {'id':id,'stop':True,'eventsFile':id+'-events.json'}
    p.stdin.write(json.dumps(q)+'\n');p.stdin.flush();end=time.monotonic()+timeout
    while time.monotonic()<end:
        with c['out'].open() as f:
            f.seek(c['cursor'])
            for line in f:
                try:r=json.loads(line)
                except ValueError:continue
                if r.get('id')==id:
                    c['cursor']=f.tell() if False else c['out'].stat().st_size
                    return r
        if p.poll() is not None:return read(name)
        time.sleep(.1)
    return {'id':id,'pending':True,'name':name}
def run(argv,cwd=BASE,timeout=55):
    r=subprocess.run(argv,cwd=cwd,capture_output=True,text=True,timeout=timeout)
    return {'exit':r.returncode,'stdout':r.stdout,'stderr':r.stderr}
print(json.dumps({'ready':True,'pid':os.getpid()}),flush=True)
for line in sys.stdin:
    if not line.strip():continue
    q=json.loads(line)
    try:
        if q.get('stop'):
            print(json.dumps({'id':q['id'],'children':[stop(n) for n in list(children)]}),flush=True);break
        exec(q['code'],globals())
        print(json.dumps({'id':q['id'],'ok':True}),flush=True)
    except Exception:
        print(json.dumps({'id':q['id'],'ok':False,'error':traceback.format_exc()}),flush=True)
