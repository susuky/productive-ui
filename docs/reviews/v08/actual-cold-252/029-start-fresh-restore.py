from pathlib import Path
import subprocess,os,json,time,shutil
r=Path('/home/nvidia/ping/productive-ui');own=r/'.artifacts/actual-cold-252'
u=shutil.disk_usage(r);print('disk_used_pct',round(u.used/u.total*100,2));assert u.used/u.total<0.8
node='/home/nvidia/.nvm/versions/node/v24.15.0/bin'
env=os.environ.copy();env['PATH']=node+':'+env['PATH'];procs={}
def spawn(name,cmd,e=env):
 log=(own/(name+'.log')).open('a')
 p=subprocess.Popen(cmd,env=e,stdout=log,stderr=subprocess.STDOUT,start_new_session=True);procs[name]=p.pid
spawn('atlas-restore',['python3',str(r/'docs/reviews/v08/atlas-evolution-185/start-neutral-runtime.py'),'--dist',str(r/'.artifacts/actual-refinement-248/atlas-dist'),'--state',str(own/'atlas-restore-state'),'--port','25134','--backend-root','/home/nvidia/ping/training-atlas'])
kenv=env.copy();kenv.update(DATA_DIR=str(own/'kanso-restore-state'),PORT='25135',PREVIEW_PORT='25136',KANSO_DIST_DIR=str(r/'.artifacts/actual-refinement-248/kanso-dist'))
spawn('kanso-restore',[node+'/node',str(r/'.artifacts/actual-cold-244/kanso-runtime.mjs')],kenv)
spawn('browser-restore',['/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome','--headless=new','--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--window-size=1440,900','--remote-debugging-port=25137','--user-data-dir='+str(own/'profile-restore'),'about:blank'])
(own/'restore-processes.json').write_text(json.dumps(procs));time.sleep(2);print(procs)
