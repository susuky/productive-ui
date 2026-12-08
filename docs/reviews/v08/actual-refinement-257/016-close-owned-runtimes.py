from pathlib import Path
import asyncio,json,os,signal,socket,datetime
from playwright.async_api import async_playwright
R=Path('/home/nvidia/ping/productive-ui');W=R/'.artifacts/actual-refinement-257';E=R/'evidence/v08/actual-refinement-257'
def open_port(p):
 with socket.socket() as s:s.settimeout(.3);return s.connect_ex(('127.0.0.1',p))==0
async def main():
 out={'startedAtUTC':datetime.datetime.now(datetime.timezone.utc).isoformat(),'browserClose':[],'serverClose':[]}
 async with async_playwright() as pw:
  for port in [25223,25225]:
   b=await pw.chromium.connect_over_cdp('http://127.0.0.1:'+str(port));s=await b.new_browser_cdp_session();await s.send('Browser.close');out['browserClose'].append({'port':port,'method':'CDP Browser.close','acknowledged':True})
 for name in ['candidate','restore']:
  pid=json.loads((W/(name+'-processes.json')).read_text())['server'];cmd=Path('/proc/'+str(pid)+'/cmdline').read_bytes()
  assert b'actual-refinement-257' in cmd and os.getpgid(pid)==pid
  os.killpg(pid,signal.SIGTERM);out['serverClose'].append({'name':name,'pid':pid,'signal':'SIGTERM','ownedCommandMatched':True})
 for n in range(100):
  if not any(open_port(p) for p in range(25220,25226)):break
  await asyncio.sleep(.1)
 out['ports']={str(p):{'open':open_port(p)} for p in range(25220,25226)};out['allOwnedPortsClosed']=not any(v['open'] for v in out['ports'].values());assert out['allOwnedPortsClosed']
 out['completedAtUTC']=datetime.datetime.now(datetime.timezone.utc).isoformat();(E/'cleanup.json').write_text(json.dumps(out,indent=2));print(json.dumps(out))
asyncio.run(main())
