import sys,json,time,traceback,asyncio
from pathlib import Path
from playwright.async_api import async_playwright
ROOT=Path('/home/nvidia/ping/productive-ui')
EV=ROOT/'evidence/v08/ordinary-cold-22-followup'
PUB=ROOT/'docs/reviews/v08/ordinary-cold-22-followup'
for p in [EV,PUB,EV/'private',EV/'downloads']: p.mkdir(parents=True,exist_ok=True)
LOG=EV/'raw-log.jsonl'
def emit(kind,data):
 row={'t':time.time(),'kind':kind,'data':data}
 with LOG.open('a') as f:f.write(json.dumps(row,ensure_ascii=False)+'\n')
 print(json.dumps(row,ensure_ascii=False),flush=True)
async def snap(page,name):
 await page.screenshot(path=str(PUB/(name+'.png')),full_page=False)
 state=await page.evaluate("""() => ({url:location.href,title:document.title,viewport:{w:innerWidth,h:innerHeight},scroll:{x:scrollX,y:scrollY},body:document.body.innerText,active:{tag:document.activeElement?.tagName,id:document.activeElement?.id},controls:[...document.querySelectorAll('input,textarea,select,button,a,[role=button]')].filter(e=>e.getClientRects().length).map(e=>({tag:e.tagName,id:e.id,text:(e.innerText||e.getAttribute('aria-label')||'').slice(0,250),type:e.type,value:e.value,placeholder:e.getAttribute('placeholder'),href:e.getAttribute('href')}))})""")
 (EV/(name+'.json')).write_text(json.dumps(state,ensure_ascii=False,indent=2))
 emit('snapshot',{'name':name,'state':state})
 return state
async def watch(page,label):
 await page.expose_function('coldEvent',lambda data:emit('dom-event',{'page':label,**data}))
 await page.add_init_script("""document.addEventListener('focusin',e=>window.coldEvent({event:'focusin',tag:e.target.tagName,id:e.target.id,name:e.target.name,value:e.target.value||''}),true);document.addEventListener('input',e=>window.coldEvent({event:'input',tag:e.target.tagName,id:e.target.id,name:e.target.name,value:e.target.value||e.target.innerText||''}),true);""")
 page.on('pageerror',lambda e:emit('pageerror',{'page':label,'error':str(e)}))
async def type_into(page,locator,value):
 await locator.wait_for(state='visible')
 await locator.click()
 await page.keyboard.press('Control+A')
 await page.keyboard.insert_text(str(value))
 actual=await locator.input_value()
 focus=await locator.evaluate('(e)=>document.activeElement===e')
 emit('typed',{'value':value,'actual':actual,'focused':focus,'match':str(value)==actual})
 return actual
async def main():
 global pw,browser,contexts,pages
 pw=await async_playwright().start()
 browser=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',headless=True,args=['--no-sandbox'])
 contexts={};pages={}
 emit('ready',{'browser':'google-chrome','root':str(ROOT)})
 while True:
  line=await asyncio.to_thread(sys.stdin.readline)
  if not line:break
  try:
   req=json.loads(line)
   if req.get('op')=='close':break
   code=req.get('code','')
   emit('command',{'id':req.get('id'),'code':code})
   fn='async def _step():\n'+''.join(' '+x+'\n' for x in code.splitlines())
   exec(fn,globals())
   result=await globals()['_step']()
   emit('result',{'id':req.get('id'),'value':result})
  except Exception as e:emit('error',{'error':str(e),'traceback':traceback.format_exc()})
 for c in contexts.values():await c.close()
 await browser.close();await pw.stop()
 emit('closed',{})
asyncio.run(main())
