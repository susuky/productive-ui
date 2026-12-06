import asyncio,json,sys,traceback,time
from pathlib import Path
from playwright.async_api import async_playwright
BASE=Path('/home/nvidia/ping/productive-ui')
E=BASE/'evidence/v08/atlas-cold-115'
A=BASE/'.artifacts/atlas-cold-115'
async def main():
 p=await async_playwright().start()
 c=await p.chromium.launch_persistent_context(str(A/'profile-main'),executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'],viewport={'width':1440,'height':960},accept_downloads=True)
 page=c.pages[0] if c.pages else await c.new_page()
 await page.goto('http://127.0.0.1:24224',wait_until='domcontentloaded')
 await page.get_by_role('button',name='開始訓練',exact=True).wait_for()
 async def capture(name):
  txt=await page.locator('body').inner_text()
  (E/f'{name}.txt').write_text(txt)
  await page.screenshot(path=str(E/f'{name}.png'))
  print(txt,flush=True)
 async def controls():
  print(json.dumps(await page.locator('input,textarea,button,select').evaluate_all('''els=>els.map(e=>({tag:e.tagName,type:e.type,text:e.textContent,placeholder:e.placeholder,aria:e.getAttribute("aria-label"),id:e.id,value:e.type==="password"?"<redacted>":e.value,visible:!!e.getClientRects().length}))'''),ensure_ascii=False),flush=True)
 ns={'p':p,'c':c,'page':page,'BASE':BASE,'E':E,'A':A,'Path':Path,'json':json,'asyncio':asyncio,'capture':capture,'controls':controls,'time':time}
 print('DRIVER_READY',flush=True)
 while True:
  line=await asyncio.to_thread(sys.stdin.readline)
  if not line:break
  try:
   req=json.loads(line);name=req.get('name','step')
   if req.get('close'):
    await c.close();await p.stop();print('DRIVER_CLOSED',flush=True);return
   code='async def __step__():\n'+''.join(' '+line+'\n' for line in req['code'].splitlines())
   exec(code,ns)
   await ns['__step__']()
   print('STEP_COMPLETE '+name,flush=True)
  except Exception as e:
   print('STEP_FAILED '+name+' '+repr(e),flush=True)
   traceback.print_exc()
   try:
    await capture('failure-'+name)
   except Exception:pass
 await c.close();await p.stop()
asyncio.run(main())
