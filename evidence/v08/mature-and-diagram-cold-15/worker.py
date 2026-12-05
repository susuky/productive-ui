import sys, json, traceback, os, time
sys.dont_write_bytecode=True
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw
E=Path('/home/nvidia/ping/productive-ui/evidence/v08/mature-and-diagram-cold-15')
D=Path('/home/nvidia/ping/productive-ui/docs/reviews/v08/mature-and-diagram-cold-15')
E.mkdir(parents=True, exist_ok=True);D.mkdir(parents=True, exist_ok=True)
P=sync_playwright().start()
browser=P.chromium.launch(channel='chrome', headless=True)
ctx=browser.new_context(viewport={'width':1440,'height':1000}, accept_downloads=True)
page=ctx.new_page()
errors=[]
page.on('pageerror',lambda e:errors.append(str(e)))
def snap(name, full=False):
 page.screenshot(path=str(E/(name+'.png')),full_page=full)
 return {'url':page.url,'title':page.title(),'body':page.locator('body').inner_text()[:16000]}
def runfile(name):
 exec((E/name).read_text(),globals())
print('READY',flush=True)
for line in sys.stdin:
 try:
  x=json.loads(line)
  if x.get('quit'):break
  exec(x['code'],globals())
 except Exception as e:print(json.dumps({'error':str(e),'trace':traceback.format_exc()}),flush=True)
 print('DONE',flush=True)
browser.close();P.stop()
print('CLOSED',flush=True)
