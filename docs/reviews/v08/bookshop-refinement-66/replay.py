from pathlib import Path
import asyncio,datetime,json,traceback
from playwright.async_api import async_playwright
R=Path('/home/nvidia/ping/productive-ui')
W=R/'.artifacts/bookshop-refinement-66';W.mkdir(parents=True,exist_ok=True)
E=R/'evidence/v08/bookshop-refinement-66';E.mkdir(parents=True,exist_ok=True)
FIX=R/'evidence/v08/ordinary-cold-62/bookshop-native-source.json'
NATIVE=json.loads(FIX.read_text())
SCALE=(R/'docs/reviews/v08/bookshop-refinement-59/true-text2x.js').read_text()
CHROME='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'
URLS={v:'http://127.0.0.1:19544/studies/plain-brief-bookshop/refinement-'+str(n)+'/' for v,n in [('before',1),('after',2)]}
attempt=1
while (E/('attempt'+str(attempt))).exists():attempt+=1
OUT=E/('attempt'+str(attempt));OUT.mkdir()
report={'attempt':attempt,'startedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'cases':[],'errors':[],'checks':[]}
def save(name,obj):(OUT/name).write_text(json.dumps(obj,ensure_ascii=False,indent=2))
def check(name,value):
 report['checks'].append({'name':name,'passed':bool(value)})
 print(('PASS ' if value else 'FAIL ')+name,flush=True)
def differences(a,b,p='$'):
 if type(a)!=type(b):return [{'path':p,'before':a,'after':b}]
 if isinstance(a,dict):
  out=[]
  for k in sorted(set(a)|set(b)):
   if k not in a or k not in b:out.append({'path':p+'.'+k,'before':a.get(k),'after':b.get(k)})
   else:out+=differences(a[k],b[k],p+'.'+k)
  return out
 if isinstance(a,list):
  if len(a)!=len(b):return [{'path':p,'beforeCount':len(a),'afterCount':len(b)}]
  return sum((differences(x,y,p+'['+str(i)+']') for i,(x,y) in enumerate(zip(a,b))),[])
 return [] if a==b else [{'path':p,'before':a,'after':b}]
async def close(page):
 if await page.locator('#modal').is_visible():await page.locator('#modal .dialog-heading [data-action="close"]').click()
async def native_import(page):
 await page.get_by_role('button',name='書目與資料',exact=True).click()
 await page.locator('#backupFile').set_input_files(str(FIX))
 await page.get_by_role('button',name='匯入並取代',exact=True).click()
 await page.get_by_role('button',name='完成',exact=True).click()
 data=await page.evaluate("JSON.parse(localStorage.getItem('yebian-bookshop.v1'))")
 assert data==NATIVE['data']
async def export(page,name):
 await close(page)
 await page.get_by_role('button',name='書目與資料',exact=True).click()
 async with page.expect_download() as pending:await page.get_by_role('button',name='匯出全部資料',exact=True).click()
 await (await pending.value).save_as(str(OUT/(name+'.json')))
 await close(page)
 return json.loads((OUT/(name+'.json')).read_text())
async def scale(page,name):
 result=await page.evaluate('enlargeActualText(2)')
 save(name+'-text.json',result)
 assert result['rootBefore']==result['rootAfter']=='16px'
 assert all(abs(x['actualFontPx']-x['requestedFontPx'])<.11 for x in result['elements'])
 return {'root':result['rootAfter'],'elements':len(result['elements']),'computedFontsMatch':True}
async def screenshot(page,name):await page.screenshot(path=str(OUT/(name+'.jpg')),type='jpeg',quality=90)
METRICS=r"""sel=>{
 const el=document.querySelector(sel);if(!el)return null;
 const r=el.getBoundingClientRect(),cs=getComputedStyle(el),range=document.createRange();range.selectNodeContents(el);
 const rs=[...range.getClientRects()].filter(r=>r.width&&r.height);
 return {x:r.x,y:r.y,width:r.width,height:r.height,bottom:r.bottom,right:r.right,font:cs.fontSize,lineHeight:cs.lineHeight,
 text:el.textContent,lines:[...new Set(rs.map(r=>Math.round(r.y)))].length,
 withinViewport:r.x>=0&&r.right<=innerWidth&&r.y>=0&&r.bottom<=innerHeight,
 overflow:document.documentElement.scrollWidth-innerWidth};
}"""
async def open_record(page):
 await page.locator('#navDesk').click()
 await page.locator('[data-action="status-filter"][data-status="collected"]').click()
 await page.locator('[data-action="record"][data-id="r-1"]').first.click()
async def layouts(browser):
 for version,url in URLS.items():
  for width,height,factor in [(1440,1000,1),(320,780,1),(320,780,2),(390,480,1),(390,480,2)]:
   name=f'{version}-{width}x{height}-{factor}x'
   ctx=await browser.new_context(viewport={'width':width,'height':height})
   page=await ctx.new_page();page.on('pageerror',lambda x:report['errors'].append(str(x)))
   await page.goto(url);await page.evaluate('document.fonts.ready');await native_import(page)
   await page.add_script_tag(content=SCALE)
   case={'version':version,'width':width,'height':height,'factor':factor,'nativeImportExact':True}
   if factor==2:case['shelfScale']=await scale(page,name+'-shelf')
   await page.evaluate("document.documentElement.style.scrollBehavior='auto';window.scrollTo(0,0)")
   case['firstBook']=await page.evaluate(METRICS,'.featured')
   case['firstTitle']=await page.evaluate(METRICS,'.featured .book-title-button')
   await screenshot(page,name+'-shelf')
   await open_record(page)
   if factor==2:case['recordScale']=await scale(page,name+'-record')
   await page.locator('#modal').evaluate('el=>el.scrollTop=0')
   case['status']=await page.evaluate(METRICS,'.record-heading .status-label')
   await screenshot(page,name+'-record-top')
   await page.locator('#modal [data-status="pending"]').scroll_into_view_if_needed()
   case['restoreButton']=await page.evaluate(METRICS,'#modal [data-status="pending"]')
   await screenshot(page,name+'-record-actions')
   if version=='after':
    check(name+' restore label one line',case['restoreButton']['lines']==1)
    check(name+' full status one line',case['status']['lines']==1)
    check(name+' no horizontal page overflow',case['restoreButton']['overflow']<=1)
    if width==390:check(name+' first book begins in first short frame',case['firstBook']['y']<height)
   await page.locator('#modal [data-status="pending"]').click()
   check(name+' status restored by actual action',await page.evaluate("JSON.parse(localStorage.getItem('yebian-bookshop.v1')).reservations[0].status")=='pending')
   if factor==2:case['pendingScale']=await scale(page,name+'-pending')
   case['pendingStatus']=await page.evaluate(METRICS,'.record-heading .status-label')
   if version=='after':check(name+' pending status remains one line',case['pendingStatus']['lines']==1)
   await page.locator('#modal [data-action="undo-transition"]').click()
   after=await page.evaluate("JSON.parse(localStorage.getItem('yebian-bookshop.v1'))")
   case['undoDifferences']=differences(NATIVE['data'],after)
   check(name+' Undo restores all content and status; only action timestamp changes',len(case['undoDifferences'])==1 and case['undoDifferences'][0]['path']=='$.reservations[0].updatedAt' and after['reservations'][0]['updatedAt']>NATIVE['data']['reservations'][0]['updatedAt'])
   report['cases'].append(case);save('report.json',report)
   await ctx.close()
async def continuity(p):
 profile=W/('profile-attempt'+str(attempt));url=URLS['after']
 context=await p.chromium.launch_persistent_context(str(profile),executable_path=CHROME,headless=True,args=['--no-sandbox'],viewport={'width':390,'height':480},accept_downloads=True)
 page=await context.new_page();page.on('pageerror',lambda x:report['errors'].append(str(x)))
 await page.goto(url);await native_import(page)
 await page.evaluate("navigator.serviceWorker.ready")
 await page.reload();await page.wait_for_function('navigator.serviceWorker.controller !== null')
 before=await export(page,'native-before-restart')
 check('Initial full UI export equals reviewer native data',before['data']==NATIVE['data'])
 await context.close()
 context=await p.chromium.launch_persistent_context(str(profile),executable_path=CHROME,headless=True,args=['--no-sandbox'],viewport={'width':390,'height':480},accept_downloads=True,offline=True)
 page=await context.new_page();page.on('pageerror',lambda x:report['errors'].append(str(x)))
 response=await page.goto(url)
 check('Full browser offline first navigation served by service worker',response.status==200 and response.from_service_worker)
 actual=await page.evaluate("JSON.parse(localStorage.getItem('yebian-bookshop.v1'))")
 check('Full native data exact after offline browser restart',actual==NATIVE['data'])
 await open_record(page)
 recordText=await page.locator('.full-notes').inner_text()
 check('Complete saved multilingual note rendered after restart',recordText==NATIVE['data']['reservations'][0]['notes'])
 await close(page);await page.locator('#cartButton').click()
 notes=await page.locator('textarea').input_value()
 check('Complete unsent draft rendered after restart',notes==NATIVE['data']['draft']['notes'])
 await screenshot(page,'offline-full-draft')
 final=await export(page,'native-offline-final')
 diff=differences(before,final)
 save('native-comparison.json',{'differences':diff,'allDataExact':final['data']==NATIVE['data'],'permittedEnvelopeField':'$.exportedAt'})
 check('Only export timestamp differs after complete offline continuity',all(x['path']=='$.exportedAt' for x in diff))
 await context.close()
async def main():
 async with async_playwright() as p:
  browser=await p.chromium.launch(executable_path=CHROME,headless=True,args=['--no-sandbox'])
  await layouts(browser);await browser.close()
  await continuity(p)
 report['passed']=all(x['passed'] for x in report['checks']) and not report['errors']
 report['finishedAt']=datetime.datetime.now(datetime.timezone.utc).isoformat()
 save('report.json',report)
 print(json.dumps({'attempt':attempt,'passed':report['passed'],'checks':len(report['checks']),'errors':report['errors']}),flush=True)
 if not report['passed']:raise SystemExit(1)
if __name__=='__main__':
 try:asyncio.run(main())
 except BaseException as e:
  report['exception']=str(e);report['traceback']=traceback.format_exc();save('report.json',report);raise
