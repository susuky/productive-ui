from pathlib import Path
from datetime import datetime,timezone
import json,os,sys,time,subprocess,shutil,traceback,re,difflib,signal,socket,zipfile,tarfile,io,struct,urllib,ast
from urllib.request import Request,urlopen
from concurrent.futures import ThreadPoolExecutor
repo=repoRoot=Path('/home/nvidia/ping/productive-ui')
A368=repo/'.artifacts/actual-refinement-368'
D368=repo/'docs/reviews/v08/actual-refinement-368'
E368=repo/'evidence/v08/actual-refinement-368'
checkpoint368=json.loads((A368/'checkpoint.json').read_text())
NODE=checkpoint368['node']
env368={**os.environ,'NODE_BINARY':NODE,'DISPLAY':':368','REVIEW_TOOLS_NODE_MODULES':str(repo/'node_modules'),'REVIEW_BROWSER_PATH':'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome','ATLAS_REVIEW_ROOT':str(A368/'after'),'REVIEW_PROJECT_ROOT':str(repo)}
sys.path.insert(0,str(A368/'after/review-tools'))
import native_compare as native368
def atlasUi368(controller,label,code):
    controller.stdin.write(json.dumps({'id':label,'code':code})+'\n');controller.stdin.flush()
    while True:
        line=controller.stdout.readline()
        if not line:raise RuntimeError('Owned controller closed before '+label)
        with (E368/'worker15-controller-output.jsonl').open('a') as stream:stream.write(line)
        value=json.loads(line)
        if value.get('id')==label:
            print(json.dumps(value,ensure_ascii=False));return value
def atlasController368(name,profile,offline=False):
    evidence=E368/name;evidence.mkdir(exist_ok=True)
    argv=[NODE,str(A368/'after/review-tools/controller.mjs'),str(profile)]+(['--offline'] if offline else [])
    p=subprocess.Popen(argv,cwd=A368/'after',stdin=subprocess.PIPE,stdout=subprocess.PIPE,stderr=open(E368/(name+'-stderr.log'),'w'),text=True,bufsize=1,env={**env368,'REVIEW_EVIDENCE_DIR':str(evidence)},start_new_session=True)
    ready=p.stdout.readline();(E368/(name+'-ready.json')).write_text(ready);print('CONTROLLER_READY',name,p.pid,ready);return p
def atlasServer368(name,port):
    argv=['python3',str(A368/'after/review-tools/launch-atlas.py'),'--backend-root',str(A368/'after/atlas-source'),'--dist',str(A368/'after/atlas-dist'),'--state',str(A368/(name+'-runtime')),'--port',str(port)]
    p=subprocess.Popen(argv,cwd=A368/'after',stdin=subprocess.DEVNULL,stdout=open(A368/(name+'-runtime-private.log'),'a'),stderr=subprocess.STDOUT,env=env368,start_new_session=True)
    print('SERVER_STARTED',name,p.pid,port);return p
def atlasCompare368(left,right,name,allow_new=False):
    p=subprocess.run(['python3',str(A368/'after/review-tools/full_compare.py'),str(left),str(right),name,'--evidence-dir',str(E368/'comparisons')]+(['--allow-new'] if allow_new else []),capture_output=True,text=True)
    (E368/(name+'.log')).write_text(p.stdout+p.stderr);print('FULL_COMPARISON',name,p.returncode);return p
closed=json.loads((E368/'cold-all-stopped.json').read_text())
remaining=[x['pid'] for x in closed['ownedProcesses'] if Path('/proc/'+str(x['pid'])).exists()]
ports=[]
for port in range(27060,27080):
    with socket.socket() as s:s.settimeout(.2);ports.append({'port':port,'connectResult':s.connect_ex(('127.0.0.1',port))})
(E368/'cold-still-stopped-before-relaunch.json').write_text(json.dumps({'time':datetime.now(timezone.utc).isoformat(),'remainingPids':remaining,'ports':ports},indent=2))
assert not remaining and not any(x['connectResult']==0 for x in ports)
xvfb368=subprocess.Popen(checkpoint368['xvfbArgs'],stdin=subprocess.DEVNULL,stdout=open(E368/'cold-xvfb.log','w'),stderr=subprocess.STDOUT,env=env368,start_new_session=True)
controller368cold=atlasController368('after-cold-browser',A368/'after-profile',True)
export368="await page.goto('http://127.0.0.1:PORT/#/settings/data');const d=page.waitForEvent('download');await page.getByRole('button',{name:'Download current backup',exact:true}).click();await (await d).saveAs(path.join(ev,'downloads','FILENAME.atlas'));return {file:'FILENAME.atlas',text:await page.locator('body').innerText()};"
print('WORKER15_COLD_READY',xvfb368.pid,controller368cold.pid)
