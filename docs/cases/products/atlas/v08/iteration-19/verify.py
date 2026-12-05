import asyncio,json,os,sys,socket,subprocess,time,traceback,datetime,pathlib
from playwright.async_api import async_playwright
ROOT=pathlib.Path('/home/nvidia/ping/productive-ui')
EA=ROOT/'evidence/v08/atlas-iteration-19';EK=ROOT/'evidence/v08/kanso-iteration-18'
PRIVATE=pathlib.Path("/tmp/daily-and-mature-fixes-18-q1kjfjqw")
servers=[];logs=[];contexts=[];E=EA
def port():
 with socket.socket() as s:s.bind(('127.0.0.1',0));return s.getsockname()[1]
def start(argv,cwd,env,name):
 log=open(PRIVATE/(name+'-'+str(len(logs))+'.log'),'w');logs.append(log)
 p=subprocess.Popen(argv,cwd=cwd,env={**os.environ,**env},stdout=log,stderr=subprocess.STDOUT);servers.append(p);return p
async def ready(url):
 import urllib.request
 for i in range(120):
  try:
   r=await asyncio.to_thread(urllib.request.urlopen,url,timeout=2);r.close();return
  except Exception:await asyncio.sleep(.25)
 raise RuntimeError('Fixture did not become ready: '+url)
async def snap(name,page,full=False):
 await page.screenshot(path=str(E/(name+'.png')),full_page=full,animations='disabled')
 return {'screenshot':str(E/(name+'.png')),'url':page.url,'text':(await page.locator('body').inner_text())[:18000]}
async def restore_fonts(page):
 return await page.evaluate("""() => { const a=window.__fixFonts||[];for(const v of a){if(v.style===null)v.e.removeAttribute('style');else v.e.setAttribute('style',v.style)}window.__fixFonts=[];return a.length}""")
async def double_fonts(page,name):
 samples=await page.evaluate("""() => {
 const all=Array.from(document.querySelectorAll('*')).filter(e=>e.getClientRects().length);
 window.__fixFonts=all.map(e=>({e,style:e.getAttribute('style')}));
 const s=all.map((e,i)=>{const c=getComputedStyle(e);return{i,tag:e.tagName,text:e.textContent?.slice(0,100),fontSize:c.fontSize,lineHeight:c.lineHeight,style:e.getAttribute('style')}});
 all.forEach((e,i)=>{e.style.setProperty('font-size',(parseFloat(s[i].fontSize)*2)+'px','important');if(s[i].lineHeight!=='normal')e.style.setProperty('line-height',(parseFloat(s[i].lineHeight)*2)+'px','important')});return s;
 }""")
 (E/(name+'-computed-fonts.json')).write_text(json.dumps(samples,ensure_ascii=False,indent=2))
 return len(samples)
async def geometry(page):
 return await page.evaluate("""() => ({
 viewport:{width:innerWidth,height:innerHeight},document:{width:document.documentElement.scrollWidth,height:document.documentElement.scrollHeight},
 outliers:Array.from(document.querySelectorAll('body *')).filter(e=>e.getClientRects().length).map(e=>({e,r:e.getBoundingClientRect()})).filter(v=>v.r.right>innerWidth+1||v.r.left < -1).filter(v=>v.r.width>0&&getComputedStyle(v.e).position!=='fixed').slice(0,30).map(v=>({tag:v.e.tagName,class:v.e.className,text:v.e.textContent?.slice(0,90),left:v.r.left,right:v.r.right,width:v.r.width})),
 controls:Array.from(document.querySelectorAll('button,input,textarea,a,[role=button]')).filter(e=>e.getClientRects().length).slice(0,100).map(e=>{const r=e.getBoundingClientRect();return{text:e.innerText?.slice(0,70),label:e.getAttribute('aria-label'),x:r.x,y:r.y,width:r.width,height:r.height}})
 })""")
async def main():
 global E
 ap=59905;kp=60859
 def serve(atlasdist,kansodist):
  start(['node','--experimental-transform-types','scripts/local-server.ts'],'/home/nvidia/ping/training-atlas',{'HOST':'127.0.0.1','PORT':str(ap),'LOCAL_DB':str(PRIVATE/'atlas.sqlite'),'LOCAL_WEB_DIR':atlasdist,'LOCAL_DEV_AUTH_ENABLED':'true','DEV_AUTH_SECRET':os.urandom(24).hex(),'CODEX_ENABLED':'false'},'atlas')
  start(['node',str(ROOT/'docs/cases/products/kanso/v08/iteration-13/fixture.mjs')],str(ROOT),{'KANSO_V08_DIST':kansodist,'KANSO_V08_DATA':str(PRIVATE/'kanso'),'KANSO_V08_PORT':str(kp),'KANSO_V08_PREVIEW':str(port()),'KANSO_V12_CANVAS':str(ROOT/'docs/cases/products/kanso/v08/iteration-15/fixture-canvas.json')},'kanso')
 serve('/tmp/atlas-v08/dist-iteration18-final','/tmp/kanso-v08/dist-iteration17-final')
 await asyncio.gather(ready(f'http://127.0.0.1:{ap}/'),ready(f'http://127.0.0.1:{kp}/'))
 setup=json.loads((PRIVATE/'atlas/setup.json').read_text())
 pw=await async_playwright().start();browser=await pw.chromium.launch(channel='chrome',headless=True)
 common={'viewport':{'width':1440,'height':900},'accept_downloads':True,'service_workers':'allow'}
 ac=await browser.new_context(**common,storage_state=setup['state']);contexts.append(ac);atlas=await ac.new_page()
 fixed=datetime.datetime.fromisoformat(setup['at'].replace('Z','+00:00'));await atlas.clock.install(time=fixed)
 kc=await browser.new_context(**common);contexts.append(kc);kanso=await kc.new_page()
 urls={'atlas':f'http://127.0.0.1:{ap}/','kanso':f'http://127.0.0.1:{kp}/'}
 note_url=urls['kanso']+'?note=66e9452d-aa05-468e-9409-c5b340e13a65'
 board_url=urls['kanso']+'?note=f388f98c-384d-4347-baa5-5886bd7774be'
 workout_url=urls['atlas']+'#/train?session=f177e5e7-1109-4d6e-86e5-80b425f66584'
 await asyncio.gather(atlas.goto(urls['atlas'],wait_until='domcontentloaded'),kanso.goto(board_url,wait_until='domcontentloaded'))
 ac.set_default_timeout(12000);kc.set_default_timeout(12000)
 ns={**globals(),**locals()}
 meta={'privateDirectory':str(PRIVATE),'urls':urls,'ownedServers':[p.pid for p in servers],'oldBuilds':['/tmp/atlas-v08/dist-iteration18-final','/tmp/kanso-v08/dist-iteration17-final']}
 for root in [EA,EK]:(root/'runtime.json').write_text(json.dumps(meta,indent=2))
 print(json.dumps({'ready':True,**meta}),flush=True)
 try:
  while True:
   line=await asyncio.to_thread(sys.stdin.readline)
   if not line:break
   cmd=json.loads(line)
   if cmd.get('close'):break
   ns['E']=EA if cmd.get('product','atlas')=='atlas' else EK
   globals()['E']=ns['E']
   record={'time':datetime.datetime.now(datetime.timezone.utc).isoformat(),'label':cmd.get('label'),'code':cmd['code']}
   try:
    wrapped='async def _op():\n'+'\n'.join('    '+x for x in cmd['code'].splitlines())
    exec(wrapped,ns);record['result']=await ns['_op']()
   except Exception:record['error']=traceback.format_exc()
   with (ns['E']/'operator-log.jsonl').open('a') as f:f.write(json.dumps(record,default=str,ensure_ascii=False)+'\n')
   print(json.dumps({k:v for k,v in record.items() if k!='code'},default=str,ensure_ascii=False),flush=True)
 finally:
  for c in contexts:
   try:await c.close()
   except Exception:pass
  await browser.close();await pw.stop()
  results=[]
  for p in servers:
   if p.poll() is None:p.terminate()
   try:p.wait(timeout=10)
   except subprocess.TimeoutExpired:p.kill();p.wait(timeout=10)
   results.append({'pid':p.pid,'exitCode':p.returncode})
  for log in logs:log.close()
  result={'closed':True,'ownedServers':results,'contextsClosed':len(contexts),'normalServicesUnchanged':True}
  for root in [EA,EK]:(root/'cleanup.json').write_text(json.dumps(result,indent=2))
  print(json.dumps(result),flush=True)
asyncio.run(main())
