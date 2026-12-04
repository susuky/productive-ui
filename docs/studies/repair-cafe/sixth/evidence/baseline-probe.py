from pathlib import Path
import json, threading, http.server, datetime, time
from playwright.sync_api import sync_playwright
ROOT=Path.cwd()
WORK=Path(__file__).resolve().parent
if WORK.name=='evidence':WORK=WORK.parent
OUT=WORK/'evidence'
OUT.mkdir(parents=True, exist_ok=True)
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args): pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),Quiet)
thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start()
base='http://127.0.0.1:'+str(server.server_port)
fixture=json.loads((ROOT/'docs/studies/repair-cafe/fifth/entered-work.json').read_text())['origins'][0]['localStorage'][0]
measure=(ROOT/'skills/productive-ui/scripts/measure-workspace.mjs').read_text().replace('export function','function')
result={'started_at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'baseline':'fifth','viewports':{}}
with sync_playwright() as pw:
 browser=pw.chromium.launch(headless=True)
 for label,w,h in [('desktop',1440,900),('phone',390,640),('narrow',320,568),('short',390,480)]:
  ctx=browser.new_context(viewport={'width':w,'height':h},device_scale_factor=1)
  ctx.add_init_script('localStorage.setItem('+json.dumps(fixture['name'])+','+json.dumps(fixture['value'])+');')
  page=ctx.new_page()
  page.goto(base+'/docs/studies/repair-cafe/fifth/',wait_until='networkidle')
  page.add_script_tag(content=measure)
  if label in ['desktop','phone']:page.screenshot(path=str(OUT/('before-'+label+'.png')))
  page.locator('[data-edit="s2"]').click()
  page.screenshot(path=str(OUT/('before-'+label+'-assignment.png')))
  result['viewports'][label]={'volunteers':page.evaluate("measureWorkspace({workspace:'#volunteer-options',records:'.vol-option',text:'.vol-option strong'})"),'save':page.locator('#session-form [type=submit]').bounding_box(),'body':page.locator('.form-body').evaluate('(el)=>({client:el.clientHeight,scroll:el.scrollHeight,top:el.scrollTop})')}
  if label=='phone':
   page.locator('#end').fill('')
   result['incomplete']={'statuses':page.locator('.vol-option small').all_text_contents(),'availability':page.locator('#availability').inner_text()}
   page.screenshot(path=str(OUT/'before-incomplete-time.png'))
   page.locator('#end').fill('09:00')
   result['invalid']={'statuses':page.locator('.vol-option small').all_text_contents(),'availability':page.locator('#availability').inner_text()}
   page.screenshot(path=str(OUT/'before-invalid-time.png'))
   page.locator('#cancel-edit').click()
   page.locator('[data-id="s2"] [data-overlap-person="p1"]').click()
   page.locator('#overlap-apply').click()
   result['overlap_saved']={'dialog_open':page.locator('#overlap-editor').evaluate('(el)=>el.open'),'primary_text':page.locator('#overlap-apply').inner_text(),'focus':page.evaluate('document.activeElement.id')}
   page.screenshot(path=str(OUT/'before-overlap-saved.png'))
  ctx.close()
 browser.close()
server.shutdown();server.server_close()
result['finished_at']=datetime.datetime.now(datetime.timezone.utc).isoformat()
(OUT/'baseline.json').write_text(json.dumps(result,indent=2)+'\n')
print(json.dumps(result,indent=2))
