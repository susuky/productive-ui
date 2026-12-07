import asyncio,json,sys,traceback,time,os
from pathlib import Path
from playwright.async_api import async_playwright
R=Path('/home/nvidia/ping/productive-ui')
E=R/'evidence/v08/ordinary-cold-136'
A=R/'.artifacts/ordinary-cold-136'
pw=None;ctx=None;p=None
async def launch(profile='primary',offline=False):
 global pw,ctx,p
 if pw is None: pw=await async_playwright().start()
 ctx=await pw.chromium.launch_persistent_context(str(A/profile),headless=True,executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',viewport={'width':1440,'height':960},offline=offline,accept_downloads=True,args=['--no-sandbox'])
 ctx.set_default_timeout(8000)
 p=ctx.pages[0] if ctx.pages else await ctx.new_page()
 print('LAUNCH',profile,'offline',offline,'initial',p.url,flush=True)
async def brief():
 print(await p.locator('body').inner_text(),flush=True)
 print('CONTROLS',await p.locator('input,textarea,select,[contenteditable=true]').evaluate_all("(es)=>es.map(e=>({tag:e.tagName,type:e.type,id:e.id,name:e.name,placeholder:e.placeholder,aria:e.getAttribute('aria-label'),value:e.value,text:e.innerText}))"),flush=True)
async def shot(name):
 await p.screenshot(path=str(E/(name+'.png')),full_page=False)
 print('SHOT',name,flush=True)
async def download(button,name):
 async with p.expect_download() as info: await button.click()
 dl=await info.value
 await dl.save_as(str(E/name))
 print('DOWNLOAD',name,dl.suggested_filename,flush=True)
async def size(w,h):
 await p.set_viewport_size({'width':w,'height':h})
async def scale(factor,name):
 data=await p.evaluate("""async(factor)=>{
 const s=window.__ordinaryColdText || (window.__ordinaryColdText={old:[]});
 for(const [e,v] of s.old){if(v)e.style.setProperty('font-size',v);else e.style.removeProperty('font-size')}
 s.old=[];await new Promise(requestAnimationFrame);
 const es=[...document.querySelectorAll('body,body *')];
 const before=es.map(e=>({e,px:parseFloat(getComputedStyle(e).fontSize),old:e.style.getPropertyValue('font-size')}));
 if(factor!==1)for(const r of before){s.old.push([r.e,r.old]);r.e.style.setProperty('font-size',(r.px*factor)+'px')}
 await new Promise(requestAnimationFrame);
 return before.filter(r=>r.e.getBoundingClientRect().width&&r.e.getBoundingClientRect().height).map(r=>({tag:r.e.tagName,role:r.e.getAttribute('role'),text:(r.e.innerText||r.e.value||r.e.getAttribute('aria-label')||'').slice(0,100),native:r.px,actual:parseFloat(getComputedStyle(r.e).fontSize),ratio:parseFloat(getComputedStyle(r.e).fontSize)/r.px}));
 }""",factor)
 (E/(name+'-fonts.json')).write_text(json.dumps(data,ensure_ascii=False,indent=2))
 bad=[r for r in data if abs(r['ratio']-factor)>.03]
 print('TEXT',factor,'elements',len(data),'bad',len(bad),flush=True)
async def main():
 global pw,ctx,p
 await launch(offline=True)
 for raw in sys.stdin:
  try:
   packet=json.loads(raw);code=packet['code']
   with (E/'operations.jsonl').open('a') as f:f.write(json.dumps({'time':time.time(),'code':code},ensure_ascii=False)+'\n')
   if code=='EXIT':
    if ctx: await ctx.close()
    if pw: await pw.stop()
    print('EXIT 0',flush=True);break
   exec('async def __step():\n'+'\n'.join(' '+line for line in code.splitlines()),globals())
   await globals()['__step']()
   print('DONE',packet.get('id'),flush=True)
  except Exception:
   err=traceback.format_exc();print(err,flush=True)
   with (E/'harness-and-attempt-errors.log').open('a') as f:f.write(err+'\n')
def differences(a,b,path='$'):
 out=[]
 if type(a)!=type(b): return [{'path':path,'before':a,'after':b}]
 if isinstance(a,dict):
  for k in a.keys()|b.keys():
   if k not in a or k not in b:out.append({'path':path+'.'+k,'before':a.get(k),'after':b.get(k),'missing':'before' if k not in a else 'after'})
   else:out+=differences(a[k],b[k],path+'.'+k)
 elif isinstance(a,list):
  if len(a)!=len(b):out.append({'path':path+'.length','before':len(a),'after':len(b)})
  for i in range(min(len(a),len(b))):out+=differences(a[i],b[i],path+'['+str(i)+']')
  for i in range(min(len(a),len(b)),max(len(a),len(b))):out.append({'path':path+'['+str(i)+']','before':a[i] if i<len(a) else None,'after':b[i] if i<len(b) else None})
 elif a!=b:out.append({'path':path,'before':a,'after':b})
 return out

asyncio.run(main())
