from pathlib import Path
import json, threading, http.server, datetime
from playwright.sync_api import sync_playwright
ROOT=Path.cwd();WORK=Path(__file__).resolve().parent
if WORK.name=='evidence':WORK=WORK.parent
OUT=WORK/'evidence';APP_ROUTE='/'+str(WORK.relative_to(ROOT))+'/'
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args): pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),Quiet)
threading.Thread(target=server.serve_forever,daemon=True).start()
base='http://127.0.0.1:'+str(server.server_port)
fixture=json.loads((WORK/'entered-work.json').read_text())['origins'][0]['localStorage'][0]
measure=(ROOT/'skills/productive-ui/scripts/measure-workspace.mjs').read_text().replace('export function','function')
explore=WORK/'explorations';explore.mkdir(exist_ok=True)
html=(WORK/'index.html').read_text().replace('href="assets/','href="../assets/').replace('src="assets/','src="../assets/')
roster="""<style>#volunteer-options{grid-template-columns:1fr;gap:5px}.vol-option{min-height:54px;padding:8px 10px}.vol-option>span{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;min-width:0}.vol-option strong{font-size:14px}.vol-option small{text-align:right;max-width:145px}.vol-option:has(input:checked){background:var(--select)}</style>"""
(explore/'compact.html').write_text(html)
(explore/'roster.html').write_text(html.replace('</head>',roster+'</head>'))
res={'started_at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'viewports':{},'alternatives':{}}
with sync_playwright() as pw:
 browser=pw.chromium.launch(headless=True)
 for label,w,h in [('desktop',1440,900),('phone',390,640),('narrow',320,568),('short',390,480)]:
  ctx=browser.new_context(viewport={'width':w,'height':h},device_scale_factor=1)
  ctx.add_init_script('localStorage.setItem('+json.dumps(fixture['name'])+','+json.dumps(fixture['value'])+');')
  page=ctx.new_page();page.goto(base+APP_ROUTE,wait_until='networkidle')
  page.add_script_tag(content=measure)
  page.locator('[data-edit="s2"]').click()
  page.screenshot(path=str(OUT/('after-'+label+'-assignment.png')))
  res['viewports'][label]={'volunteers':page.evaluate("measureWorkspace({workspace:'#volunteer-options',records:'.vol-option',text:'.vol-option strong'})"),'save':page.locator('#session-form [type=submit]').bounding_box(),'body':page.locator('.form-body').evaluate('(el)=>({client:el.clientHeight,scroll:el.scrollHeight,top:el.scrollTop})')}
  if label=='phone':
   page.screenshot(path=str(OUT/'option-compact.png'))
   page.locator('[value=p1][name=volunteer]').uncheck()
   page.locator('#session-form [type=submit]').click()
   assert not page.locator('#editor').evaluate('(el)=>el.open')
   res['alternatives']['compact']={'completed':True,'focused':page.evaluate('document.activeElement.getAttribute("data-edit")')}
   page.goto(base+APP_ROUTE+'explorations/roster.html',wait_until='networkidle')
   page.add_script_tag(content=measure);page.locator('[data-edit="s2"]').click()
   page.screenshot(path=str(OUT/'option-roster.png'))
   res['alternatives']['roster']={'volunteers':page.evaluate("measureWorkspace({workspace:'#volunteer-options',records:'.vol-option'})")}
   page.locator('[value=p1][name=volunteer]').uncheck();page.locator('#session-form [type=submit]').click()
   res['alternatives']['roster']['completed']=not page.locator('#editor').evaluate('(el)=>el.open')
  ctx.close()
 browser.close()
server.shutdown();server.server_close()
res['finished_at']=datetime.datetime.now(datetime.timezone.utc).isoformat()
(OUT/'composition-probe.json').write_text(json.dumps(res,indent=2)+'\n')
print(json.dumps(res,indent=2))
