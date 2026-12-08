"""Matched native Kanso navigation observations on the 231 baseline and 239 candidate."""
from pathlib import Path
import argparse,asyncio,json,sys,time,traceback
from playwright.async_api import async_playwright
ROOT=Path('/home/nvidia/ping/productive-ui')
sys.path.insert(0,str(ROOT/'docs/reviews/v08/kanso-search-layout-229'))
import native_support_final as H
parser=argparse.ArgumentParser()
parser.add_argument('variant',choices=['before','candidate'])
parser.add_argument('--attempt',required=True)
parser.add_argument('--port',type=int,required=True)
args=parser.parse_args()
assert args.attempt.replace('-','').isalnum()
WORK=ROOT/'.artifacts/actual-refinement-239'
OUT=ROOT/'evidence/v08/actual-refinement-239'/'kanso-navigation'/args.attempt
STATE=WORK/'kanso-navigation'/args.attempt
OUT.mkdir(parents=True);STATE.mkdir(parents=True)
DIST=ROOT/('.artifacts/release-integration-231/kanso-dist' if args.variant=='before' else '.artifacts/actual-refinement-239/kanso-dist')
report={'variant':args.variant,'dist':str(DIST),'fixture':str(H.FIXTURE),'checks':[],'pageErrors':[],'complete':False}
def save():H.save_json(OUT/'result.json',report)
def check(name,passed,details=None):
 report['checks'].append({'name':name,'passed':bool(passed),'details':details});save()
async def settle(page):
 await page.evaluate('() => document.fonts.ready')
 await page.evaluate('() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))')
async def metrics(page):
 return await page.evaluate("""() => {
 const rect=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,bottom:r.bottom}};
 const list=document.querySelector('.note-list'), lr=list?rect(list):null;
 const rows=[...document.querySelectorAll('.note-row')].filter(e=>e.getClientRects().length).map(e=>({
 id:e.dataset.listNoteId,rect:rect(e),title:e.querySelector('.note-row-title')?.textContent,
 titleRect:e.querySelector('.note-row-title')?rect(e.querySelector('.note-row-title')):null,
 lineClamp:getComputedStyle(e.querySelector('.note-row-title')).webkitLineClamp,
 fullAccessibleText:e.querySelector('.note-open')?.textContent,
 tooltip:e.querySelector('.note-open')?.title
 }));
 return {viewport:{width:innerWidth,height:innerHeight},scrollWidth:document.documentElement.scrollWidth,
 list:lr,rows,fullyVisible:lr?rows.filter(r=>r.rect.y>=lr.y&&r.rect.bottom<=Math.min(lr.bottom,innerHeight)).length:0,
 active:{tag:document.activeElement.tagName,className:document.activeElement.className,value:document.activeElement.value||''},
 title:document.querySelector('.document-title')?.value};
}""")
async def capture(page,name):
 await settle(page);m=await metrics(page)
 await page.screenshot(path=str(OUT/(name+'.png')),full_page=False)
 H.save_json(OUT/(name+'.json'),m);return m
async def run():
 server=context=pw=None
 try:
  server=H.OwnServer(DIST,STATE,args.port,args.port+1,OUT);await server.ready()
  pw=await async_playwright().start()
  context=await H.launch(pw,STATE/'profile');page=await context.new_page()
  page.on('pageerror',lambda e:report['pageErrors'].append(str(e)))
  base='http://127.0.0.1:'+str(args.port)+'/'
  await H.import_native(page,base)
  await page.get_by_role('button',name='所有筆記',exact=True).click()
  await page.locator('.note-open[data-note-id="'+H.RIVER+'"]').click()
  await page.wait_for_function('(title)=>document.querySelector("textarea.document-title")?.value===title',arg=H.RIVER_TITLE)
  await page.locator('.bn-editor[contenteditable=true]').wait_for()
  report['desktop']=await capture(page,'desktop-1440')
  check('full_native_fixture_opened',report['desktop']['title']==H.RIVER_TITLE)
  report['beforeArchive']=await H.export_native(page,OUT/'before.zip')
  # JSON report retains the complete manifests; original members stay in native ZIPs.
  report['beforeArchive']={'notes':len(report['beforeArchive'][0]['notes']),'aliases':len(report['beforeArchive'][0].get('aliases',[])),'originalMembers':len(report['beforeArchive'][1])}
  titles=await H.palette(page,H.RIVER_TITLE,OUT,'palette-title')
  assert titles and titles[0]==H.RIVER_TITLE,titles
  await page.keyboard.press('Enter')
  await page.locator('.command-modal').wait_for(state='hidden')
  await settle(page)
  report['keyboard']=await capture(page,'keyboard-destination')
  focused=report['keyboard']['active']
  check('palette_focus_enters_note',focused['className'].split().count('document-title')>0,focused)
  # Continue through normal controls; the baseline observation is kept even if focus failed.
  await page.locator('.bn-editor[contenteditable=true]').click()
  await page.keyboard.press('Control+End')
  await page.keyboard.press('Enter')
  text='239：下次送工具前先確認門鈴。'
  await page.keyboard.insert_text(text)
  await page.get_by_role('button',name='已同步',exact=True).wait_for(timeout=30000)
  await page.reload(wait_until='domcontentloaded')
  await page.locator('.bn-editor[contenteditable=true]').wait_for()
  check('ordinary_edit_saved_reopened',text in await page.locator('.bn-editor[contenteditable=true]').inner_text())
  for width in [390,320]:
   await page.set_viewport_size({'width':width,'height':800})
   m=await capture(page,'editor-'+str(width))
   check('editor_no_overflow_'+str(width),m['scrollWidth']<=width+1,m['viewport'])
  await page.set_viewport_size({'width':1440,'height':1000})
  await page.reload(wait_until='domcontentloaded')
  await page.locator('.bn-editor[contenteditable=true]').wait_for()
  await page.evaluate("""() => {
   const nodes=[document.body,...document.body.querySelectorAll('*')].filter(e=>e instanceof HTMLElement&&!['SCRIPT','STYLE','LINK','META'].includes(e.tagName));
   const sizes=nodes.map(e=>parseFloat(getComputedStyle(e).fontSize));
   nodes.forEach((e,i)=>e.style.setProperty('font-size',sizes[i]*2+'px','important'));
  }""")
  report['text200']=await capture(page,'text-200')
  check('text200_no_horizontal_overflow',report['text200']['scrollWidth']<=1441,report['text200']['viewport'])
  check('no_page_errors',not report['pageErrors'],report['pageErrors'])
  report['complete']=True
 except Exception as e:
  report['failure']=traceback.format_exc()
  try:
   if context and context.pages:await context.pages[-1].screenshot(path=str(OUT/'failure.png'))
  except Exception:pass
  raise
 finally:
  try:
   if context:await context.close();report['browserClosed']=True
  finally:
   try:
    if server:await server.close();report['serverClosed']=True
   finally:
    if pw:await pw.stop()
    save()
asyncio.run(run())
print(json.dumps({'variant':args.variant,'complete':report['complete'],'checks':report['checks']},ensure_ascii=False))
if args.variant=='candidate' and not all(x['passed'] for x in report['checks']):sys.exit(1)
