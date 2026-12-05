import sys,json,traceback,time,os,io,contextlib
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path('/home/nvidia/ping/productive-ui')
OUT=ROOT/'docs/reviews/v08/mature-and-diagram-cold-12'
OUT.mkdir(parents=True,exist_ok=True)
(OUT/'screens').mkdir(exist_ok=True)
(OUT/'downloads').mkdir(exist_ok=True)
LOG=OUT/'raw-actions.ndjson'
pw=sync_playwright().start()
browser=pw.chromium.launch(headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
ctx=browser.new_context(viewport={'width':1440,'height':900},accept_downloads=True)
ctx.tracing.start(screenshots=True,snapshots=True,sources=False)
page=ctx.new_page()
errors=[]
def watch(p):
 p.on('pageerror',lambda e: errors.append({'url':p.url,'error':str(e)}))
 p.on('console',lambda e: errors.append({'url':p.url,'console':e.text}) if e.type=='error' else None)
watch(page)
def shot(name,p=None):
 (p or page).screenshot(path=str(OUT/'screens'/name),full_page=True)
 print('SCREEN',name)
def brief(p=None):
 p=p or page
 print(p.locator('body').inner_text()[:18000])
def controls(p=None):
 p=p or page
 print(json.dumps(p.locator('button,input,select,a,summary').evaluate_all("(els)=>els.map(e=>({tag:e.tagName,text:(e.innerText||'').slice(0,100),aria:e.getAttribute('aria-label'),title:e.getAttribute('title'),type:e.type,value:e.value,checked:e.checked,options:e.options?[...e.options].map(o=>({label:o.label,value:o.value})):null}))"),ensure_ascii=False))
print('READY',str(OUT),flush=True)
for line in sys.stdin:
 try:
  req=json.loads(line)
  buf=io.StringIO()
  started=time.time()
  with contextlib.redirect_stdout(buf):
   exec(req['code'],globals())
  result={'time':time.strftime('%Y-%m-%dT%H:%M:%SZ',time.gmtime()),'label':req.get('label'),'code':req['code'],'output':buf.getvalue(),'elapsed':round(time.time()-started,3)}
 except Exception as e:
  result={'time':time.strftime('%Y-%m-%dT%H:%M:%SZ',time.gmtime()),'label':req.get('label') if 'req' in globals() else None,'code':req.get('code') if 'req' in globals() else line,'error':traceback.format_exc()}
 with LOG.open('a') as f:f.write(json.dumps(result,ensure_ascii=False)+'\n')
 print(json.dumps(result,ensure_ascii=False),flush=True)
