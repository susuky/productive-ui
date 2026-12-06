import asyncio,ast,json,sys,traceback
from pathlib import Path
from playwright.async_api import async_playwright
BASE=Path('/home/nvidia/ping/productive-ui')
ART=BASE/'.artifacts/kanso-cold-72'
EV=BASE/'evidence/v08/kanso-cold-72'
async def main():
 global pw,context,page
 pw=await async_playwright().start()
 context=await pw.chromium.launch_persistent_context(str(ART/'profile-source'),executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,viewport={'width':1440,'height':1000},accept_downloads=True,args=['--no-sandbox'])
 page=context.pages[0] if context.pages else await context.new_page()
 await page.goto('http://127.0.0.1:22772/',wait_until='networkidle')
 print(json.dumps({'ready':True}),flush=True)
 while True:
  line=sys.stdin.readline()
  if not line:break
  try:
   obj=json.loads(line)
   if obj.get('stop'):
    await context.close()
    await pw.stop()
    print('{"stopped":true}',flush=True)
    break
   src=Path(obj['file']).read_text() if 'file' in obj else obj['code']
   c=compile(src,'<worker>','exec',flags=ast.PyCF_ALLOW_TOP_LEVEL_AWAIT)
   result=eval(c,globals(),globals())
   if asyncio.iscoroutine(result):await result
   print(json.dumps({'done':obj.get('id')}),flush=True)
  except Exception as e:
   print(json.dumps({'error':str(e),'trace':traceback.format_exc()}),flush=True)
asyncio.run(main())
