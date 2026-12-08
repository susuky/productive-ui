from pathlib import Path
import asyncio,json,os,signal,socket,subprocess,time,urllib.request,datetime
from playwright.async_api import async_playwright
R=Path('/home/nvidia/ping/productive-ui');W=R/'.artifacts/actual-refinement-257';D=R/'docs/reviews/v08/actual-refinement-257';E=R/'evidence/v08/actual-refinement-257'
def open_port(port):
 with socket.socket() as s:s.settimeout(.2);return s.connect_ex(('127.0.0.1',port))==0
async def main():
 out={'startedAtUTC':datetime.datetime.now(datetime.timezone.utc).isoformat(),'closed':[]}
 async with async_playwright() as pw:
  b=await pw.chromium.connect_over_cdp('http://127.0.0.1:25221');session=await b.new_browser_cdp_session();await session.send('Browser.close');out['baselineBrowserCloseAcknowledged']=True
 for name in ['baseline','candidate']:
  pid=json.loads((W/(name+'-processes.json')).read_text())['server']
  cmd=Path('/proc/'+str(pid)+'/cmdline').read_bytes()
  assert b'actual-refinement-257' in cmd and os.getpgid(pid)==pid
  os.killpg(pid,signal.SIGTERM);out['closed'].append({'name':name,'serverPid':pid,'signal':'SIGTERM'})
 for i in range(100):
  if not any(open_port(p) for p in range(25220,25224)): break
  await asyncio.sleep(.1)
 out['oldPortsClosed']={str(p):not open_port(p) for p in range(25220,25224)}
 assert all(out['oldPortsClosed'].values())
 for name,port,cdp in [('candidate',25222,25223),('restore',25224,25225)]:
  for p in [port,cdp]: assert not open_port(p)
  s=subprocess.Popen(['python3',str(D/'start-private-atlas.py'),'--dist',str(W/'atlas-dist'),'--state',str(W/(name+'-state')),'--port',str(port),'--backend-root',str(W/'atlas-source')],stdout=(W/(name+'-launch.log')).open('a'),stderr=subprocess.STDOUT,start_new_session=True)
  b=subprocess.Popen(['/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome','--headless=new','--no-sandbox','--disable-dev-shm-usage','--remote-debugging-port='+str(cdp),'--user-data-dir='+str(W/(name+'-profile')),'about:blank'],stdout=(W/(name+'-browser.log')).open('a'),stderr=subprocess.STDOUT,start_new_session=True)
  info={'server':s.pid,'browser':b.pid,'origin':'http://127.0.0.1:'+str(port),'cdp':'http://127.0.0.1:'+str(cdp)}
  (W/(name+'-processes.json')).write_text(json.dumps(info,indent=2));out[name+'Started']=info
  for u in [info['origin'],info['cdp']+'/json/version']:
   for i in range(150):
    try:
     with urllib.request.urlopen(u,timeout=2) as response: assert response.status==200
     break
    except Exception:
     assert s.poll() is None
     await asyncio.sleep(.1)
   else:raise RuntimeError('Owned runtime readiness timeout')
 out['completedAtUTC']=datetime.datetime.now(datetime.timezone.utc).isoformat();(E/'cold-cycle.json').write_text(json.dumps(out,indent=2));print(json.dumps(out),flush=True)
asyncio.run(main())
