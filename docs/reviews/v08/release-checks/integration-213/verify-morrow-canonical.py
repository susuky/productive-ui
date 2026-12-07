from pathlib import Path
from datetime import datetime,timezone
import json,threading,http.server,functools,traceback,shutil
from playwright.sync_api import sync_playwright
R=Path('/home/nvidia/ping/productive-ui');E=R/'evidence/v08/release-checks/integration-213/morrow-canonical'
W=R/'.artifacts/release-integration-213/morrow-canonical-profile-qualified';I=R/'evidence/v08/ordinary-evolution-206/native/morrow-input.json'
E.mkdir(parents=True,exist_ok=False);assert not W.exists()
class Handler(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=str(R/'docs')))
thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start()
url='http://127.0.0.1:'+str(server.server_port)+'/studies/morrow-press/'
result={'at':datetime.now(timezone.utc).isoformat(),'complete':False,'url':url,'views':[]};ctx=None
def export(page,name):
 menu=page.locator('#workspace-menu')
 if menu.get_attribute('open')is None:menu.locator('summary').click()
 with page.expect_download()as d:page.locator('#export').click()
 target=E/(name+'.json');d.value.save_as(str(target))
 if menu.get_attribute('open')is not None:menu.locator('summary').click()
 return json.loads(target.read_text())
try:
 with sync_playwright()as pw:
  ctx=pw.chromium.launch_persistent_context(str(W),executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,args=['--no-sandbox'],accept_downloads=True,viewport={'width':1440,'height':900})
  page=ctx.pages[0];errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto(url,wait_until='networkidle');page.locator('#quantity').wait_for()
  page.locator('#import-file').set_input_files(str(I));page.locator('#confirm-import').click()
  page.wait_for_function("!document.querySelector('#import-dialog').open")
  original=json.loads(I.read_text());initial=export(page,'complete-import');assert initial==original
  page.reload(wait_until='networkidle');reloaded=export(page,'complete-reload');assert reloaded==original
  for width,height in [(1440,900),(390,844),(320,740)]:
   page.set_viewport_size({'width':width,'height':height});page.screenshot(path=str(E/('canonical-'+str(width)+'.png')))
   metrics=page.evaluate('({width:innerWidth,documentWidth:document.documentElement.scrollWidth,artLoaded:document.querySelector("#artwork").naturalWidth>0})')
   assert metrics['documentWidth']<=width and metrics['artLoaded']
   result['views'].append(metrics)
  page.evaluate("async()=>{await navigator.serviceWorker.ready}")
  page.wait_for_function("navigator.serviceWorker.controller!==null")
  ctx.close();ctx=None;server.shutdown();server.server_close();thread.join(timeout=5)
  ctx=pw.chromium.launch_persistent_context(str(W),executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,args=['--no-sandbox'],accept_downloads=True,viewport={'width':390,'height':844})
  page=ctx.new_page();assert page.url=='about:blank';ctx.set_offline(True)
  assert page.evaluate('navigator.onLine')is False
  page.goto(url,wait_until='domcontentloaded');page.locator('#quantity').wait_for()
  cold=export(page,'complete-cold-offline');assert cold==original
  page.screenshot(path=str(E/'canonical-cold-offline.png'))
  result.update({'complete':True,'fullNativeImportExact':True,'fullNativeReloadExact':True,'freshBrowserOfflineBeforeFirstNavigation':True,'ownedServerClosed':not thread.is_alive(),'fullColdNativeExact':True,'pageErrors':errors})
  assert not errors
  ctx.close();ctx=None
except BaseException:result['failure']=traceback.format_exc();raise
finally:
 if thread.is_alive():server.shutdown();server.server_close();thread.join(timeout=5)
 (E/'verification.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
 print(json.dumps(result,ensure_ascii=False))
 if result['complete']:shutil.rmtree(W)
