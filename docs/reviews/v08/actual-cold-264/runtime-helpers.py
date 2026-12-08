import os, json, subprocess, time, signal
from pathlib import Path
ROOT=Path('/home/nvidia/ping/productive-ui');OWN=ROOT/'.artifacts/actual-cold-264';EV=ROOT/'evidence/v08/actual-cold-264';DOC=ROOT/'docs/reviews/v08/actual-cold-264';NODE='/home/nvidia/.nvm/versions/node/v24.15.0/bin/node'
servers={}
def event(value):
    value['time']=time.time()
    with (EV/'process-events.jsonl').open('a') as f:f.write(json.dumps(value)+'\n')
    print(json.dumps(value),flush=True)
def start_runtime(label='main',a=25520,k=25521,kp=25522):
    state=EV/'private'/label;state.mkdir(parents=True,exist_ok=True)
    env=os.environ.copy();env['NODE_BINARY']=NODE
    atlas=subprocess.Popen(['python3',str(ROOT/'docs/reviews/v08/actual-refinement-262/launch-atlas.py'),'--backend-root',str(OWN/'candidate/atlas-source'),'--dist',str(OWN/'candidate/atlas-dist'),'--state',str(state/'atlas'),'--port',str(a)],cwd=ROOT,env=env,stdout=(state/'atlas-launch.log').open('a'),stderr=subprocess.STDOUT,start_new_session=True)
    env.update(DATA_DIR=str(state/'kanso'),KANSO_DIST_DIR=str(OWN/'candidate/kanso-dist'),PORT=str(k),PREVIEW_PORT=str(kp),KANSO_ACCESS_TOKEN='')
    kanso=subprocess.Popen([NODE,str(ROOT/'docs/reviews/v08/actual-refinement-262/launch-kanso.mjs'),str(OWN/'candidate/kanso-source')],cwd=ROOT,env=env,stdout=(state/'kanso-launch.log').open('a'),stderr=subprocess.STDOUT,start_new_session=True)
    servers[label]=[atlas.pid,kanso.pid]
    event({'event':'runtime-start','label':label,'pids':servers[label],'ports':[a,k,kp]})
def stop_runtime(label):
    pids=servers[label]
    for pid in pids:os.kill(pid,signal.SIGTERM)
    for _ in range(50):
        live=[p for p in pids if Path('/proc',str(p)).exists() and ') Z ' not in Path('/proc',str(p),'stat').read_text()]
        if not live:break
        time.sleep(.1)
    event({'event':'runtime-stop','label':label,'pids':pids,'remaining':live})
def start_node():
    global node
    node=subprocess.Popen([NODE,str(DOC/'node-worker.mjs')],cwd=ROOT,stdin=subprocess.PIPE,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True,bufsize=1,start_new_session=True)
    print(node.stdout.readline().rstrip())
    event({'event':'node-start','pid':node.pid})
def nrun(code):
    with (EV/'native-actions.jsonl').open('a') as f:f.write(json.dumps({'time':time.time(),'code':code})+'\n')
    node.stdin.write(json.dumps({'code':code})+'\n');node.stdin.flush()
    lines=[]
    while True:
        line=node.stdout.readline()
        if not line:raise RuntimeError('Node worker exited')
        if line.strip()=='REVIEW264_NODE_DONE':break
        lines.append(line)
    out=''.join(lines);print(out,flush=True)
    with (EV/'native-results.log').open('a') as f:f.write(out+'\n')
