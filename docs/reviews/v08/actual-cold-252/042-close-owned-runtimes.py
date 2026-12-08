from pathlib import Path
import asyncio,json,os,signal,socket,time,datetime
from playwright.async_api import async_playwright
R=Path('/home/nvidia/ping/productive-ui');P=R/'.artifacts/actual-cold-252';E=R/'evidence/v08/actual-cold-252'
async def main():
 out={'startedAtUTC':datetime.datetime.now(datetime.timezone.utc).isoformat(),'browserClose':[],'serverClose':[]}
 async with async_playwright() as pw:
  for port in [25133,25137]:
   try:
    b=await pw.chromium.connect_over_cdp('http://127.0.0.1:'+str(port))
    s=await b.new_browser_cdp_session()
    await s.send('Browser.close')
    out['browserClose'].append({'port':port,'method':'CDP Browser.close','acknowledged':True})
   except Exception as exc:
    out['browserClose'].append({'port':port,'method':'CDP Browser.close','errorType':type(exc).__name__})
 for fn in ['processes.json','restore-processes.json']:
  pids=json.loads((P/fn).read_text())
  for name,pid in pids.items():
   if name.startswith('browser'): continue
   entry={'name':name,'pid':pid}
   try:
    cmd=Path('/proc/'+str(pid)+'/cmdline').read_bytes().replace(b'\0',b' ').decode()
    authorized=('actual-cold-252' in cmd) if name.startswith('atlas') else ('actual-cold-244/kanso-runtime.mjs' in cmd)
    entry['ownedCommandMatched']=authorized
    entry['groupMatchesPid']=os.getpgid(pid)==pid
    if authorized and entry['groupMatchesPid']:
     os.killpg(pid,signal.SIGTERM);entry['signal']='SIGTERM'
    else: entry['stopped']=False
   except ProcessLookupError: entry['alreadyClosed']=True
   except FileNotFoundError: entry['alreadyClosed']=True
   out['serverClose'].append(entry)
 await asyncio.sleep(3)
 def port_open(port):
  with socket.socket() as s:
   s.settimeout(.5);return s.connect_ex(('127.0.0.1',port))==0
 out['ports']={str(port):{'open':port_open(port)} for port in range(25130,25138)}
 out['allOwnedPortsClosed']=not any(x['open'] for x in out['ports'].values())
 out['completedAtUTC']=datetime.datetime.now(datetime.timezone.utc).isoformat()
 (E/'cleanup.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n')
 print(json.dumps(out,ensure_ascii=False))
asyncio.run(main())
