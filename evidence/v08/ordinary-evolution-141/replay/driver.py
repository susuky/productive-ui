import asyncio,json,sys,time,traceback,os
from pathlib import Path
from playwright.async_api import async_playwright
R=Path(os.environ.get('EV141_REPO_DIR','/home/nvidia/ping/productive-ui'))
E=Path(os.environ.get('EV141_EVIDENCE_DIR',str(R/'evidence/v08/ordinary-evolution-141/replay-output')))
E.mkdir(parents=True,exist_ok=True)
A=Path(os.environ.get('EV141_RUNTIME_DIR',str(R/'.artifacts/ordinary-evolution-141-replay')))
A.mkdir(parents=True,exist_ok=True)
F=R/'evidence/v08/ordinary-cold-136'
PROFILE=sys.argv[1] if len(sys.argv)>1 else 'design'
OFFLINE='--offline' in sys.argv
LABEL=PROFILE+('-cold' if OFFLINE else '')
class Tee:
 def write(self,s):
  sys.__stdout__.write(s);sys.__stdout__.flush()
  with (E/(LABEL+'-results.log')).open('a') as f:f.write(s)
 def flush(self):sys.__stdout__.flush()
sys.stdout=Tee()
async def shot(name):
 await p.screenshot(path=str(E/(name+'.png')))
 print('SHOT',name,flush=True)
async def download(button,name):
 async with p.expect_download() as info:await button.click()
 dl=await info.value;await dl.save_as(str(E/name))
 print('DOWNLOAD',name,dl.suggested_filename,flush=True)
async def size(w,h):
 await p.set_viewport_size({'width':w,'height':h})
 await p.wait_for_timeout(120)
async def textscale(factor,name):
 result=await p.evaluate("""factor=>{
  for(const r of window.__font141||[]){
   if(!r.el.isConnected)continue;
   for(const prop of ['font-size','line-height']){
    const v=r.old[prop];
    if(v.value)r.el.style.setProperty(prop,v.value,v.priority);else r.el.style.removeProperty(prop);
   }
  }
  document.documentElement.style.setProperty('font-size','16px','important');
  document.documentElement.style.setProperty('zoom','1','important');
  const nodes=[document.body,...document.body.querySelectorAll('*')].filter(e=>e.getClientRects().length&&getComputedStyle(e).display!=='none');
  const rows=nodes.map(el=>{
   const cs=getComputedStyle(el),font=parseFloat(cs.fontSize),line=cs.lineHeight;
   return {el,old:Object.fromEntries(['font-size','line-height'].map(k=>[k,{value:el.style.getPropertyValue(k),priority:el.style.getPropertyPriority(k)}])),font,line,finiteLine:line.endsWith('px')&&Number.isFinite(parseFloat(line))?parseFloat(line):null};
  });
  window.__font141=rows;
  if(factor!==1)for(const r of rows){
   r.el.style.setProperty('font-size',(r.font*factor)+'px','important');
   if(r.finiteLine!==null)r.el.style.setProperty('line-height',(r.finiteLine*factor)+'px','important');
  }
  return rows.map(r=>{const cs=getComputedStyle(r.el);return {tag:r.el.tagName,id:r.el.id,classes:typeof r.el.className==='string'?r.el.className:'',text:(r.el.innerText||r.el.getAttribute('aria-label')||'').slice(0,120),nativeFont:r.font,actualFont:parseFloat(cs.fontSize),nativeLine:r.line,actualLine:cs.lineHeight,fontRatio:parseFloat(cs.fontSize)/r.font,lineRatio:r.finiteLine===null?null:parseFloat(cs.lineHeight)/r.finiteLine}});
 }""",factor)
 await p.wait_for_timeout(150)
 data={'factor':factor,'viewport':p.viewport_size,'root':await p.evaluate("({font:getComputedStyle(document.documentElement).fontSize,zoom:getComputedStyle(document.documentElement).zoom})"),'elements':result,'mismatches':[x for x in result if abs(x['fontRatio']-factor)>0.01 or x['lineRatio'] is not None and abs(x['lineRatio']-factor)>0.01]}
 (E/(name+'-fonts.json')).write_text(json.dumps(data,ensure_ascii=False,indent=2))
 print('SCALE',name,'elements',len(result),'bad',len(data['mismatches']),flush=True)
 return data
async def native_still_import(path):
 await p.locator('summary[aria-label="Transfer"]').click()
 async with p.expect_file_chooser() as fc:await p.get_by_role('button',name='Import workspace',exact=True).click()
 await (await fc.value).set_files(str(path))
 print('IMPORT_DIALOG',await p.get_by_role('dialog').inner_text())
 await p.locator('#confirm-notes-import').click()
 await p.wait_for_timeout(150)
async def native_book_import(path):
 await p.get_by_role('button',name='書目與資料',exact=True).click()
 await p.locator('#backupFile').set_input_files(str(path))
 await p.get_by_role('button',name='匯入並取代',exact=True).click()
 await p.get_by_role('button',name='完成',exact=True).click()
async def native_photo_import(path):
 summary=p.locator('summary[aria-label="移轉草稿"]')
 if not await summary.evaluate('(e)=>e.parentElement.open'):await summary.click()
 async with p.expect_file_chooser() as fc:await p.get_by_role('button',name='匯入草稿').click()
 await (await fc.value).set_files(str(path))
 await p.wait_for_timeout(150)
def differences(a,b,path='$'):
 out=[]
 if type(a)!=type(b):return [{'path':path,'before':a,'after':b}]
 if isinstance(a,dict):
  for k in a.keys()|b.keys():
   if k not in a or k not in b:out.append({'path':path+'.'+k,'before':a.get(k),'after':b.get(k),'missing':'before' if k not in a else 'after'})
   else:out+=differences(a[k],b[k],path+'.'+k)
 elif isinstance(a,list):
  if len(a)!=len(b):out.append({'path':path+'.length','before':len(a),'after':len(b)})
  for i in range(max(len(a),len(b))):
   if i>=min(len(a),len(b)):out.append({'path':path+'['+str(i)+']','before':a[i] if i<len(a) else None,'after':b[i] if i<len(b) else None})
   else:out+=differences(a[i],b[i],path+'['+str(i)+']')
 elif a!=b:out.append({'path':path,'before':a,'after':b})
 return out
async def geometry(selectors,name):
 data=await p.evaluate("""selectors=>Object.fromEntries(selectors.map(s=>[s,[...document.querySelectorAll(s)].filter(e=>e.getClientRects().length).map(e=>({text:(e.innerText||e.value||'').slice(0,200),box:e.getBoundingClientRect().toJSON(),clientHeight:e.clientHeight,scrollHeight:e.scrollHeight,clientWidth:e.clientWidth,scrollWidth:e.scrollWidth,display:getComputedStyle(e).display,overflow:getComputedStyle(e).overflow}))]))""",selectors)
 (E/(name+'-geometry.json')).write_text(json.dumps(data,ensure_ascii=False,indent=2))
 print('GEOMETRY',name,'saved',flush=True)
 return data
async def close_browser():
 proc={}
 for f in Path('/proc').iterdir():
  if not f.name.isdigit():continue
  try:
   cmd=(f/'cmdline').read_bytes().replace(bytes([0]),b' ').decode(errors='replace')
   parent=int(next(x.split()[1] for x in (f/'status').read_text().splitlines() if x.startswith('PPid:')))
   proc[int(f.name)]={'pid':int(f.name),'ppid':parent,'cmd':cmd}
  except (OSError,StopIteration,ValueError):pass
 owned={k for k,v in proc.items() if '--user-data-dir='+str(A/PROFILE) in v['cmd']}
 while True:
  more=owned|{k for k,v in proc.items() if v['ppid'] in owned}
  if more==owned:break
  owned=more
 (E/(LABEL+'-browser-before-close.json')).write_text(json.dumps([proc[k] for k in sorted(owned)],indent=2))
 await ctx.close();await pw.stop()
 gone={str(k):not Path('/proc',str(k)).exists() for k in sorted(owned)}
 (E/(LABEL+'-browser-after-close.json')).write_text(json.dumps(gone,indent=2))
 print('BROWSER_CLOSED',gone,flush=True)
async def main():
 global pw,ctx,p
 pw=await async_playwright().start()
 ctx=await pw.chromium.launch_persistent_context(str(A/PROFILE),executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,viewport={'width':1440,'height':960},accept_downloads=True,offline=OFFLINE,args=['--no-sandbox'])
 p=ctx.pages[0]
 p.set_default_timeout(10000)
 launch={'profile':PROFILE,'runLabel':LABEL,'initialURL':p.url,'offlineBeforeFirstNavigation':OFFLINE,'time':time.time()}
 (E/(LABEL+'-launch.json')).write_text(json.dumps(launch,indent=2))
 print('LAUNCH',launch,flush=True)
 for raw in sys.stdin:
  packet={}
  try:
   packet=json.loads(raw);code=packet['code']
   with (E/'operations.jsonl').open('a') as f:f.write(json.dumps({'time':time.time(),'profile':PROFILE,'runLabel':LABEL,'packetBytes':len(raw.encode()),**packet},ensure_ascii=False)+'\n')
   if code=='EXIT':
    await close_browser();print('EXIT 0',flush=True);break
   exec('async def __step():\n'+'\n'.join(' '+line for line in code.splitlines()),globals())
   await globals()['__step']()
   print('DONE',packet.get('id'),flush=True)
  except Exception:
   err=traceback.format_exc();print(err,flush=True)
   with (E/'failures.jsonl').open('a') as f:f.write(json.dumps({'time':time.time(),'profile':PROFILE,'runLabel':LABEL,'id':packet.get('id'),'traceback':err},ensure_ascii=False)+'\n')
asyncio.run(main())
