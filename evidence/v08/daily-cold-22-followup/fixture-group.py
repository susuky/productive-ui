from pathlib import Path
import os, subprocess, signal, time, socket, json
base=Path('/home/nvidia/ping/productive-ui/evidence/v08/daily-cold-22-followup')
private=base/'private'
running=[]
stop=False
def finish(*_):
 global stop
 stop=True
signal.signal(signal.SIGTERM,finish);signal.signal(signal.SIGINT,finish)
def start(name,cmd,cwd,env):
 log=(private/(name+'-server.log')).open('w')
 p=subprocess.Popen(cmd,cwd=cwd,env=env,stdout=log,stderr=subprocess.STDOUT,start_new_session=True)
 running.append((name,p,log))
 return p
try:
 env=os.environ.copy();env.update(HOST='127.0.0.1',PORT='6451',LOCAL_DB=str(private/'atlas.sqlite'),LOCAL_WEB_DIR=str(private/'atlas-web'),LOCAL_DEV_AUTH_ENABLED='true',DEV_AUTH_SECRET=json.loads((private/'atlas-account/setup.json').read_text())['secret'],CODEX_ENABLED='false')
 start('atlas',['node','--experimental-transform-types','scripts/local-server.ts'],'/home/nvidia/ping/training-atlas',env)
 env=os.environ.copy();env.update(KANSO_V08_DIST=str(private/'kanso-web'),KANSO_V08_DATA=str(private/'kanso'),KANSO_V08_PORT='6452',KANSO_V08_PREVIEW='6453',KANSO_V12_CANVAS='/home/nvidia/ping/productive-ui/docs/cases/products/kanso/v08/iteration-15/fixture-canvas.json')
 start('kanso',['node','docs/cases/products/kanso/v08/iteration-13/fixture.mjs'],'/home/nvidia/ping/productive-ui',env)
 start('chrome',['google-chrome','--headless=new','--no-sandbox','--disable-dev-shm-usage','--remote-debugging-address=127.0.0.1','--remote-debugging-port=6454','--user-data-dir='+str(private/'browser'),'--window-size=1440,900','about:blank'],'/home/nvidia/ping/productive-ui',os.environ.copy())
 (private/'processes.json').write_text(json.dumps([{'name':n,'pid':p.pid} for n,p,f in running],indent=2))
 deadline=time.time()+25
 ports=[]
 while time.time()<deadline:
  ports=[]
  for port in [6451,6452,6453,6454]:
   try:
    with socket.create_connection(('127.0.0.1',port),timeout=.3):ports.append(port)
   except OSError:pass
  if len(ports)==4:break
  if any(p.poll() is not None for _,p,_ in running):break
  time.sleep(.3)
 print(json.dumps({'readyPorts':ports,'processes':[{'name':n,'pid':p.pid,'exit':p.poll()} for n,p,f in running]}),flush=True)
 while not stop and not (private/'stop').exists():
  if any(p.poll() is not None for _,p,_ in running):
   print('Owned child exited; stopping fixture group',flush=True);break
  time.sleep(.4)
finally:
 for name,p,f in running:
  if p.poll() is None:os.killpg(p.pid,signal.SIGTERM)
 results=[]
 for name,p,f in running:
  try:p.wait(timeout=15)
  except subprocess.TimeoutExpired:os.killpg(p.pid,signal.SIGKILL);p.wait()
  f.close();results.append({'name':name,'pid':p.pid,'exit':p.returncode,'log':str((private/(name+'-server.log')).relative_to(base))})
 (base/'owned-process-exits.json').write_text(json.dumps(results,indent=2))
 print(json.dumps({'cleanup':results}),flush=True)
