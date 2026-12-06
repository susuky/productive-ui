from pathlib import Path
import asyncio,datetime,json,subprocess,traceback
from playwright.async_api import async_playwright
R=Path('/home/nvidia/ping/productive-ui')
O=R/'.artifacts/bookshop-refinement-59'
E=R/'evidence/v08/bookshop-refinement-59'
V=R/'docs/reviews/v08/bookshop-refinement-59'
SK=R/'.artifacts/ordinary-bookshop-53/productive-ui/scripts'
CHROME='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'
URLS={'before':'http://127.0.0.1:19544/studies/plain-brief-bookshop/initial/index.html','after':'http://127.0.0.1:19544/studies/plain-brief-bookshop/refinement-1/index.html'}
FIX=O/'inputs/native-offline-source.json'
NATIVE=json.loads(FIX.read_text())
AUTHOR=json.loads((O/'inputs/authored-originals.json').read_text())['bookshop']
SCALE=(O/'true-text2x.js').read_text()
MEASURE=(SK/'measure-workspace.mjs').read_text().replace('export ','')
AUDIT=(SK/'audit-interface.mjs').read_text().replace('export ','')
AXE=Path(subprocess.run(['node','-e',"console.log(require.resolve('axe-core/axe.min.js'))"],cwd=R,capture_output=True,text=True,check=True).stdout.strip()).read_text()
attempt=1
while (O/('verification-attempt'+str(attempt)+'.json')).exists():attempt+=1
PREFIX='attempt'+str(attempt)+'-'
report={'attempt':attempt,'startedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'cases':[],'checks':[],'errors':[],'failures':[]}
def save(path,obj):path.write_text(json.dumps(obj,ensure_ascii=False,indent=2))
def passed(name):report['checks'].append(name);print('PASS '+name,flush=True)
async def close_dialog(page):
 if await page.locator('#modal').is_visible():await page.locator('#modal .dialog-heading [data-action="close"]').click()
async def native_import(page):
 await page.get_by_role('button',name='書目與資料',exact=True).click()
 await page.locator('#backupFile').set_input_files(str(FIX))
 await page.get_by_role('button',name='匯入並取代',exact=True).click()
 await page.get_by_role('button',name='完成',exact=True).click()
 actual=await page.evaluate("JSON.parse(localStorage.getItem('yebian-bookshop.v1'))")
 assert actual==NATIVE['data'],'UI import did not retain complete native data'
async def native_export(page,name):
 await close_dialog(page)
 await page.get_by_role('button',name='書目與資料',exact=True).click()
 async with page.expect_download() as pending:
  await page.get_by_role('button',name='匯出全部資料',exact=True).click()
 download=await pending.value
 path=E/(PREFIX+name+'.json')
 await download.save_as(str(path))
 await close_dialog(page)
 return json.loads(path.read_text())
async def scale(page,name):
 values=await page.evaluate('enlargeActualText(2)')
 assert values['rootBefore']==values['rootAfter']=='16px',values
 assert all(abs(x['actualFontPx']-x['requestedFontPx'])<.11 for x in values['elements'])
 save(E/(PREFIX+name+'-text-computed.json'),values)
 return {'rootBefore':values['rootBefore'],'rootAfter':values['rootAfter'],'elements':len(values['elements']),'allActualFontsEqualRequested':True}
async def screen(page,name):
 await page.screenshot(path=str(E/(PREFIX+name+'.png')))
async def measure_feature(page):
 return await page.evaluate(r'''() => {
  const feature=document.querySelector('.featured'), cover=feature.querySelector('.cover'), info=feature.querySelector('.book-details');
  const bounds=el=>{const r=el.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,bottom:r.bottom,right:r.right}};
  const c=bounds(cover),d=bounds(info),glyphs=[];
  for(const node of cover.querySelectorAll('.cover-title,.cover-meta,.cover-series,.cover-stamp')){
   if(!node.getClientRects().length)continue;
   const range=document.createRange();range.selectNodeContents(node);
   for(const r of range.getClientRects())glyphs.push({text:node.textContent,rect:{x:r.x,y:r.y,right:r.right,bottom:r.bottom,width:r.width,height:r.height},outsideCover:r.x<c.x-.5||r.right>c.right+.5||r.y<c.y-.5||r.bottom>c.bottom+.5});
  }
  return {rootFont:getComputedStyle(document.documentElement).fontSize,cover:c,details:d,
   coverTitleFont:parseFloat(getComputedStyle(cover.querySelector('.cover-title')).fontSize),
   bookTitleFont:parseFloat(getComputedStyle(info.querySelector('.book-title-button')).fontSize),
   stacked:c.bottom<=d.y+1,clippedGlyphRects:glyphs.filter(r=>r.outsideCover),glyphs,
   pageOverflow:document.documentElement.scrollWidth-innerWidth};
 }''')
async def measure_action(page):
 try:
  result=await page.evaluate("measureWorkspace({workspace:'#modal .dialog-footer [data-action=\"add\"]'})")
 except Exception as error:
  result={'workspace':{'fullyVisible':False,'fullyWithinClip':False},'meterError':str(error),'method':'The bundled meter reported that the workspace is not visible; raw element bounds are retained.'}
 box=await page.locator('#modal .dialog-footer [data-action="add"]').bounding_box()
 return {'bounds':box,'bottom':box['y']+box['height'],'measurement':result}
async def audit(page,name):
 await page.add_script_tag(content=AUDIT)
 await page.add_script_tag(content=AXE)
 own=await page.evaluate("auditInterface({root:'#modal',minTextPx:12,targetPx:24})")
 axe=await page.evaluate("async()=>await axe.run(document,{resultTypes:['violations','incomplete']})")
 save(V/(PREFIX+name+'-audit.json'),{'interface':own,'axe':axe})
 return {'findings':own['findings'],'violations':[{'id':v['id'],'nodes':len(v['nodes'])} for v in axe['violations']],'incomplete':[v['id'] for v in axe['incomplete']]}
async def layout_cases(browser):
 for version in ['before','after']:
  for width,multiple in [(320,1),(320,2),(390,1),(390,2)]:
   name=version+'-'+str(width)+'x480-'+str(multiple)+'x'
   context=await browser.new_context(viewport={'width':width,'height':480})
   page=await context.new_page()
   page.on('pageerror',lambda e:report['errors'].append(str(e)))
   await page.goto(URLS[version]);await page.evaluate('document.fonts.ready')
   await page.evaluate("document.documentElement.style.scrollBehavior='auto'")
   await native_import(page)
   await page.add_script_tag(content=SCALE);await page.add_script_tag(content=MEASURE)
   case={'version':version,'viewport':{'width':width,'height':480},'textMultiplier':multiple,'nativeImportExact':True}
   if multiple==2:case['shelfText']=await scale(page,name+'-shelf')
   await page.evaluate('window.scrollTo(0,0)')
   await screen(page,name+'-shelf-first')
   case['feature']=await measure_feature(page)
   case['firstReserve']=await page.locator('.featured [data-action="add"]').bounding_box()
   await page.locator('.featured .cover-button').focus()
   await page.locator('.featured').screenshot(path=str(E/(PREFIX+name+'-featured.png')))
   case['featureCaptureFocus']=await page.evaluate("document.activeElement.className")
   await page.locator('.featured .cover-button').click()
   if multiple==2:case['detailText']=await scale(page,name+'-detail')
   await page.evaluate("document.querySelector('#modal').scrollTop=0")
   await screen(page,name+'-detail-first')
   case['action']=await measure_action(page)
   case['descriptionWidth']=await page.locator('.detail-description').evaluate('el=>el.getBoundingClientRect().width')
   if version=='after':
    if case['feature']['clippedGlyphRects']:report['failures'].append(name+' has clipped cover glyphs')
    if width==390 and multiple==1 and case['firstReserve']['y']+case['firstReserve']['height']>480:report['failures'].append(name+' ordinary first reserve left the initial short frame')
    if multiple==2 and not case['feature']['stacked']:report['failures'].append(name+' featured card did not wrap at enlarged text')
    if case['feature']['pageOverflow']>1:report['failures'].append(name+' page overflow')
    if not case['action']['measurement']['workspace']['fullyVisible']:report['failures'].append(name+' primary action not fully reachable')
    await page.locator('#modal>.dialog-body').evaluate('el=>{el.scrollTop=el.scrollHeight}')
    case['actionAfterReading']=await measure_action(page)
    if not case['actionAfterReading']['measurement']['workspace']['fullyVisible']:report['failures'].append(name+' primary action lost while reading')
    await screen(page,name+'-detail-read-end')
    if width==390 and multiple==2:
     await page.locator('#modal>.dialog-body').evaluate('el=>{el.scrollTop=0}')
     await page.locator('#modal>.dialog-body').focus()
     await page.keyboard.press('End')
     await page.wait_for_function("document.querySelector('#modal>.dialog-body').scrollTop>0")
     case['keyboardDescriptionScroll']=True
     case['audit']=await audit(page,name)
     if case['audit']['findings'] or case['audit']['violations']:report['failures'].append(name+' targeted audit finding')
     await page.locator('#modal .dialog-footer [data-action="add"]').click()
     await page.wait_for_function("document.activeElement.matches('#modal .dialog-footer .primary')")
     case['addedFocus']=True
     case['addedText']=await scale(page,name+'-added')
     case['actionAfterAdd']=await measure_action(page)
     assert case['actionAfterAdd']['measurement']['workspace']['fullyVisible']
     await page.locator('#modal [data-action="cart"]').click()
     assert await page.locator('#reservationForm').count()==1
     assert await page.evaluate("JSON.parse(localStorage.getItem('yebian-bookshop.v1')).draft.items[0].bookId")=='river'
     case['visibleReserveAndCartCompleted']=True
   report['cases'].append(case)
   await context.close()
  # Preserve one ordinary desktop composition comparison.
  context=await browser.new_context(viewport={'width':1440,'height':1000})
  page=await context.new_page();await page.goto(URLS[version]);await page.evaluate('document.fonts.ready')
  await native_import(page);await screen(page,version+'-desktop-shelf')
  await context.close()
 original=next(c for c in report['cases'] if c['version']=='before' and c['viewport']['width']==320 and c['textMultiplier']==2)
 original_short=next(c for c in report['cases'] if c['version']=='before' and c['viewport']['width']==390 and c['textMultiplier']==1)
 report['originalFailures']={'narrow2xClippedGlyphRects':len(original['feature']['clippedGlyphRects']),'narrow2xDetailsWidth':original['feature']['details']['width'],'shortDetailActionBottom':original_short['action']['bottom'],'shortDetailActionVisible':original_short['action']['measurement']['workspace']['fullyVisible']}
 assert original['feature']['clippedGlyphRects'],'Expected narrow original failure was not reproduced'
 assert not original_short['action']['measurement']['workspace']['fullyVisible'],'Expected original offscreen detail action was not reproduced'
 if report['failures']:raise AssertionError(report['failures'])
 passed('Matched native UI imports reproduce both original failures and verify normal/true-2x 320/390 short layouts with HTML fixed at 16px')
async def data_and_offline(p):
 profile=O/('browser-profile-attempt'+str(attempt))
 context=await p.chromium.launch_persistent_context(str(profile),executable_path=CHROME,headless=True,args=['--no-sandbox'],viewport={'width':390,'height':480},accept_downloads=True)
 page=context.pages[0] if context.pages else await context.new_page()
 page.on('pageerror',lambda e:report['errors'].append(str(e)))
 await page.goto(URLS['after']);await page.evaluate('document.fonts.ready');await native_import(page)
 imported=await native_export(page,'native-import-export')
 assert imported['data']==NATIVE['data']
 native_record=NATIVE['data']['reservations'][0]
 assert native_record['notes']==AUTHOR['note'].replace('15:30','16:00').replace('Friday evening','Thursday evening')
 report['lineage']={'nativeImportExportExact':True,'sourceOriginalRelation':'Full authored bookshop note, with the reviewer-observed 15:30→16:00 and Friday→Thursday edits.','sourceRecord':native_record}
 await page.locator('#navDesk').click()
 await page.locator('[data-action="record"][data-id="r-1"]').first.click()
 assert await page.locator('.full-notes').inner_text()==native_record['notes']
 await page.get_by_role('button',name='修改取書資料',exact=True).click()
 await page.add_script_tag(content=SCALE);await page.add_script_tag(content=MEASURE)
 report['lineage']['editorText']=await scale(page,'record-editor')
 await page.locator('#editNotes').fill(AUTHOR['note'])
 assert await page.locator('#editNotes').input_value()==AUTHOR['note']
 await page.locator('#recordSave').scroll_into_view_if_needed()
 await screen(page,'record-editor-2x-before-save')
 report['lineage']['saveBounds']=await page.evaluate("measureWorkspace({workspace:'#recordSave'})")
 await page.locator('#recordSave').click()
 assert await page.locator('.full-notes').inner_text()==AUTHOR['note']
 await page.evaluate('restoreActualText()')
 await close_dialog(page)
 authored=await native_export(page,'native-authored-note')
 saved=authored['data']['reservations'][0]
 assert saved['notes']==AUTHOR['note']
 for key in native_record:
  if key not in ['notes','updatedAt']:assert saved[key]==native_record[key],key
 assert authored['data']['books']==NATIVE['data']['books']
 report['lineage']['authoredWriteRecord']=saved
 # One actual counter transition and Undo checks the stored record identity and complete payload.
 await page.locator('#navDesk').click()
 await page.locator('[data-action="quick-collect"][data-id="r-1"]').click()
 await page.locator('#quickUndo').click()
 undone=await native_export(page,'native-after-undo')
 restored=undone['data']['reservations'][0]
 for key in saved:
  if key!='updatedAt':assert restored[key]==saved[key],key
 assert restored['items'][0]['bookId']=='river' and restored['id']=='r-1'
 report['lineage']['undoRecord']=restored
 report['lineage']['undoPreservedExceptIntentionalUpdateTimestamp']=True
 passed('Complete multilingual authored notes, original record ID/code/bookId and original item snapshots survive actual edit, native export and collection Undo')
 await page.evaluate('navigator.serviceWorker.ready')
 if not await page.evaluate('Boolean(navigator.serviceWorker.controller)'):await page.reload()
 await page.wait_for_function('Boolean(navigator.serviceWorker.controller)')
 report['offline']={'serviceWorkerControlled':True,'scope':await page.evaluate('navigator.serviceWorker.ready.then(r=>r.scope)')}
 session=await context.new_cdp_session(page);await session.send('Network.clearBrowserCache')
 await context.close()
 # Fully new Chromium process using only the persisted profile; networking disabled before entry.
 context=await p.chromium.launch_persistent_context(str(profile),executable_path=CHROME,headless=True,args=['--no-sandbox'],viewport={'width':390,'height':480},accept_downloads=True)
 await context.set_offline(True)
 page=context.pages[0] if context.pages else await context.new_page()
 page.on('pageerror',lambda e:report['errors'].append(str(e)))
 await page.goto(URLS['after']+'?offline=refinement59')
 await page.locator('.featured').wait_for();await page.evaluate('document.fonts.ready')
 assert await page.evaluate('navigator.onLine') is False
 assert await page.evaluate("Array.from(document.styleSheets).some(s=>s.href?.endsWith('/refinement.css'))")
 await page.locator('#navDesk').click();await page.locator('[data-action="record"][data-id="r-1"]').first.click()
 assert await page.locator('.full-notes').inner_text()==AUTHOR['note']
 await screen(page,'fresh-offline-reopen-record')
 reopened=await native_export(page,'native-fresh-offline-reopen')
 assert reopened['data']==undone['data']
 report['offline'].update({'fullBrowserRestart':True,'ordinaryHttpCacheCleared':True,'networkDisabledBeforeEntry':True,'fullNativeDataExact':True})
 await context.close()
 passed('Fresh browser process reopens the exact entry offline with the new stylesheet; complete exported data equals the post-Undo workspace')
async def run():
 async with async_playwright() as p:
  browser=await p.chromium.launch(executable_path=CHROME,headless=True,args=['--no-sandbox'])
  try:await layout_cases(browser)
  finally:await browser.close()
  await data_and_offline(p)
try:
 asyncio.run(run())
 assert not report['errors'],report['errors']
 report['passed']=True
except Exception as error:
 report['failure']=str(error);report['traceback']=traceback.format_exc();print(report['traceback'],flush=True)
finally:
 report['completedAt']=datetime.datetime.now(datetime.timezone.utc).isoformat()
 save(O/('verification-attempt'+str(attempt)+'.json'),report)
 save(V/('verification-attempt'+str(attempt)+'.json'),report)
 print('bookshop59 attempt '+str(attempt)+' complete',flush=True)
if not report.get('passed'):raise SystemExit(1)
