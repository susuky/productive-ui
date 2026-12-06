from pathlib import Path
import json,sys,traceback,datetime
from playwright.sync_api import sync_playwright
ROOT=Path('/home/nvidia/ping/productive-ui')
EV=ROOT/'evidence/v08/daily-cold-38'
ART=ROOT/'.artifacts/daily-cold-38'
inputs=json.loads((EV/'original-inputs.json').read_text())
pw=sync_playwright().start()
browser=pw.chromium.launch(headless=True,args=['--no-sandbox'])
contexts={}
pages={}
for key in ['atlas','kanso']:
 contexts[key]=browser.new_context(viewport={'width':1440,'height':900},locale='zh-TW',timezone_id='UTC',accept_downloads=True)
 pages[key]=contexts[key].new_page()
 pages[key].set_default_timeout(5000)
page=pages['atlas']
def use(key):
 global page
 page=pages[key]
 return page
def dump():
 return {'url':page.url,'viewport':page.viewport_size,'text':page.locator('body').inner_text(),'controls':page.locator('button, input, textarea, select, [role="button"],[contenteditable="true"],[role="textbox"],a').evaluate_all("(els)=>els.map(e=>({tag:e.tagName,role:e.getAttribute('role'),type:e.getAttribute('type'),text:(e.innerText||'').slice(0,180),label:e.getAttribute('aria-label'),placeholder:e.getAttribute('placeholder'),title:e.getAttribute('title'),disabled:e.disabled,editable:e.contentEditable}))")}
def capture(name):
 page.screenshot(path=str(EV/(name+'.jpg')),quality=80,type='jpeg',full_page=False)
 data=dump()
 (EV/(name+'.json')).write_text(json.dumps(data,ensure_ascii=False,indent=2))
 return data
def apply_text(name):
 src=(ROOT/'skills/productive-ui/scripts/text-enlargement.mjs').read_text().replace('export ','')
 page.evaluate(src+'\nwindow.enlargeText=enlargeText;window.observeEnlargedText=observeEnlargedText;window.restoreText=restoreText;')
 first=page.evaluate('async()=>await enlargeText(2)')
 page.wait_for_timeout(250)
 out=page.evaluate('(label)=>observeEnlargedText(label)',name)
 (EV/(name+'-text-metrics.json')).write_text(json.dumps({'initial':first,'observation':out},ensure_ascii=False,indent=2))
 capture(name)
 return {k:v for k,v in out.items() if k not in ['measurements','added']}
print('BROWSER_READY',flush=True)
for line in sys.stdin:
 try:
  req=json.loads(line)
  if req.get('close'):
   for ctx in contexts.values():ctx.close()
   browser.close();pw.stop()
   print(json.dumps({'id':req.get('id'),'closed':True}),flush=True)
   break
  code=req['code']
  with (EV/'actions.ndjson').open('a') as out:out.write(json.dumps({'id':req.get('id'),'at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'code':code},ensure_ascii=False)+'\n')
  globals().pop('result',None)
  exec(code,globals())
  response={'id':req.get('id'),'ok':True,'result':globals().get('result')}
 except Exception as error:
  response={'id':req.get('id') if 'req' in globals() else None,'ok':False,'error':str(error),'trace':traceback.format_exc()}
 with (EV/'actions.ndjson').open('a') as out:out.write(json.dumps(response,ensure_ascii=False,default=str)+'\n')
 print(json.dumps(response,ensure_ascii=False,default=str),flush=True)
