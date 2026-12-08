from pathlib import Path
import subprocess,os,json,time,signal,socket,datetime
r=Path('/home/nvidia/ping/productive-ui')
own=r/'.artifacts/actual-cold-252'
ev=r/'evidence/v08/actual-cold-252'
old=json.loads((own/'processes.json').read_text())
for name in ['atlas','kanso']:
 os.killpg(old[name],signal.SIGTERM)
time.sleep(2)
closed={}
for port in [25130,25131,25133]:
 with socket.socket() as s:closed[str(port)]=s.connect_ex(('127.0.0.1',port))!=0
print('owned ports closed',closed)
assert all(closed.values())
node='/home/nvidia/.nvm/versions/node/v24.15.0/bin'
env=os.environ.copy();env['PATH']=node+':'+env['PATH']
new={}
def spawn(name,cmd,e=env):
 log=(own/(name+'.log')).open('a')
 p=subprocess.Popen(cmd,env=e,stdout=log,stderr=subprocess.STDOUT,start_new_session=True)
 new[name]=p.pid
spawn('atlas',['python3',str(r/'docs/reviews/v08/atlas-evolution-185/start-neutral-runtime.py'),'--dist',str(r/'.artifacts/actual-refinement-248/atlas-dist'),'--state',str(own/'atlas-state'),'--port','25130','--backend-root','/home/nvidia/ping/training-atlas'])
kenv=env.copy();kenv.update(DATA_DIR=str(own/'kanso-state'),PORT='25131',PREVIEW_PORT='25132',KANSO_DIST_DIR=str(r/'.artifacts/actual-refinement-248/kanso-dist'))
spawn('kanso',[node+'/node',str(r/'.artifacts/actual-cold-244/kanso-runtime.mjs')],kenv)
spawn('browser',['/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome','--headless=new','--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--window-size=1440,900','--remote-debugging-port=25133','--user-data-dir='+str(own/'profile-main'),'about:blank'])
(own/'processes.json').write_text(json.dumps(new))
(ev/'cold-cycle.json').write_text(json.dumps({'utc':datetime.datetime.now(datetime.timezone.utc).isoformat(),'before':old,'closed':closed,'after':new,'profile':'profile-main'},indent=2))
time.sleep(2)
print('new owned process IDs',new)
