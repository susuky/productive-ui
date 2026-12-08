from pathlib import Path
import argparse,asyncio,json,os,socket,subprocess,sys,time,traceback,zipfile
from playwright.async_api import async_playwright
ROOT=Path('/home/nvidia/ping/productive-ui')
sys.path.insert(0,str(ROOT/'docs/reviews/v08/kanso-search-layout-229'))
import native_support_final as H
parser=argparse.ArgumentParser();parser.add_argument('variant',choices=['before','candidate']);parser.add_argument('--attempt',default='1')
args=parser.parse_args()
WORK=ROOT/'.artifacts/actual-refinement-248'
STATE=WORK/('kanso-'+args.variant+'-'+args.attempt)
OUT=ROOT/'evidence/v08/actual-refinement-248'/('kanso-'+args.variant+'-'+args.attempt)
DIST=ROOT/('.artifacts/actual-refinement-239/kanso-dist' if args.variant=='before' else '.artifacts/actual-refinement-248/kanso-dist')
PORT=25050 if args.variant=='before' else 25052
BASE=f'http://127.0.0.1:{PORT}/'
STATE.mkdir(parents=True,exist_ok=True);OUT.mkdir(parents=True,exist_ok=True)
report={'variant':args.variant,'sourceDist':str(DIST),'input':str(H.FIXTURE),'checks':[],'pageErrors':[],'runtime':[]}
def save():H.save_json(OUT/'result.json',report)
def check(name,ok,details=None):
 report['checks'].append({'name':name,'passed':bool(ok),'details':details});save();print(json.dumps(report['checks'][-1],ensure_ascii=False),flush=True)
class Server:
 def __init__(self):
  assert not H.listening(PORT) and not H.listening(PORT+1)
  (STATE/'data').mkdir(exist_ok=True)
  self.log=(OUT/'server.log').open('a')
  env={**os.environ,'DATA_DIR':str(STATE/'data'),'PORT':str(PORT),'PREVIEW_PORT':str(PORT+1),'KANSO_DIST_DIR':str(DIST)}
  self.p=subprocess.Popen([H.NODE,str(ROOT/'.artifacts/actual-cold-244/kanso-runtime.mjs')],cwd=ROOT,env=env,stdout=self.log,stderr=subprocess.STDOUT,start_new_session=True)
  report['runtime'].append({'startPid':self.p.pid,'port':PORT})
 async def ready(self):
  for _ in range(300):
   if self.p.poll() is not None:raise RuntimeError('Private server stopped')
   if H.listening(PORT) and H.listening(PORT+1):return
   await asyncio.sleep(.1)
  raise RuntimeError('Server startup timeout')
 async def close(self):
  if self.p.poll() is None:self.p.terminate()
  await asyncio.wait_for(asyncio.to_thread(self.p.wait),20)
  self.log.close()
  report['runtime'].append({'closedPid':self.p.pid,'exit':self.p.returncode,'portsClosed':not H.listening(PORT) and not H.listening(PORT+1)})
  save()
async def launch(pw,offline=False,profile='profile'):
 c=await pw.chromium.launch_persistent_context(str(STATE/profile),executable_path=H.CHROME,headless=True,offline=offline,viewport={'width':1440,'height':960},locale='zh-TW',timezone_id='UTC',accept_downloads=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 c.set_default_timeout(20000)
 p=c.pages[0] if c.pages else await c.new_page()
 p.on('pageerror',lambda e:report['pageErrors'].append(str(e)))
 return c,p
async def settled(page):
 await page.evaluate('()=>document.fonts.ready')
 await page.wait_for_timeout(350)
async def position(page):
 return await page.evaluate("""() => {
 const node=document.querySelector('.note-primary .note-workspace') || document.querySelector('.note-workspace');
 const p=[...document.querySelectorAll('.bn-inline-content')].find(e=>e.textContent.includes('螺絲起子'));
 const r=e=>{const b=e.getBoundingClientRect();return{x:b.x,y:b.y,width:b.width,height:b.height,bottom:b.bottom}};
 return {url:location.href,title:document.querySelector('.document-title')?.value,scrollTop:node?.scrollTop,scrollHeight:node?.scrollHeight,clientHeight:node?.clientHeight,target:p?{text:p.textContent,...r(p)}:null,
 viewport:{w:innerWidth,h:innerHeight},scrollWidth:document.documentElement.scrollWidth,
 stored:localStorage.getItem('kanso-scroll-248070a7-c870-4b91-ae22-f84eb4868485'),anchor:localStorage.getItem('kanso-scroll-248070a7-c870-4b91-ae22-f84eb4868485-block'),
 heading:document.querySelector('.document-heading')?r(document.querySelector('.document-heading')):null,
 first:document.querySelector('.bn-inline-content')?r(document.querySelector('.bn-inline-content')):null,
 controls:[...document.querySelectorAll('.block-formatting button,.block-formatting summary')].filter(e=>e.getClientRects().length).map(e=>({name:e.getAttribute('aria-label')||e.title||e.textContent,...r(e)})),
 text:document.querySelector('.bn-editor')?.innerText};
 }""")
async def capture(page,name):
 await settled(page);m=await position(page);await page.screenshot(path=str(OUT/(name+'.png')),full_page=False);H.save_json(OUT/(name+'.json'),m);return m
async def search(page,query):
 await H.palette(page,query,OUT,'search-'+query)
 await page.locator('.command-row[data-result-kind="note"]').filter(has_text=H.RIVER_TITLE).first.click()
 await page.locator('.bn-editor[contenteditable=true]').wait_for()
 await settled(page)
async def river(page):
 await H.open_note(page,H.RIVER,H.RIVER_TITLE);await settled(page)
def compare_native(before,after):
 bm,bb=before;am,ab=after
 authored=['id','workspace_id','notebook_id','title','kind','content','tags','favorite','trashed','icon','source_url','position','parent_page_id','trashed_by_parent','parentPageId']
 bn={n['id']:n for n in bm['notes']};an={n['id']:n for n in am['notes']}
 equal=set(bn)==set(an) and all(all(an[key].get(k)==v for k,v in note.items() if k in authored) for key,note in bn.items())
 originals={}
 actual={}
 for manifest,members,dest in [(bm,bb,originals),(am,ab,actual)]:
  for attachment in manifest.get('attachments',[]):
   key=(attachment['id'],attachment['note_id'],attachment['name'],attachment['mime'])
   dest[key]=members.get('attachments/'+attachment['path'])
  for key,value in members.items():
   if key.startswith(('html-assets/','capture-drafts/')):dest[key]=value
 return {'completeNoteFieldsEqual':equal,'noteCount':len(an),'allOriginalMemberNamesRetained':set(originals)==set(actual),'allOriginalBytesEqual':originals==actual,'originalCount':len(originals),'captureDraftsEqual':bm.get('captureDrafts')==am.get('captureDrafts'),'sections':{k:bm.get(k)==am.get(k) for k in ['links','aliases','notionImports','personalTasks','graphDismissals','courses','agent']}}
async def close(c,server=None):
 if c:await c.close();report['runtime'].append({'entireBrowserClosed':True})
 if server:await server.close()
 save()
async def run():
 c=server=None
 async with async_playwright() as pw:
  try:
   server=Server();await server.ready();c,page=await launch(pw)
   await H.import_native(page,BASE);await river(page);await page.set_viewport_size({'width':390,'height':667})
   text=(ROOT/'skills/productive-ui/scripts/text-enlargement.mjs').read_text().replace('export ','')
   for mode in ['root','fixed-root']:
    await page.reload();await page.locator('.bn-editor[contenteditable=true]').wait_for();await settled(page)
    await page.locator('.bn-inline-content').first.click();await page.locator('.block-formatting').wait_for();await settled(page)
    await page.evaluate('()=>{'+text+';window.__t248={enlargeText,observeEnlargedText,restoreText};}')
    fonts=await page.evaluate('opts=>window.__t248.enlargeText(opts)',{'factor':2,'includeRoot':mode=='root'})
    H.save_json(OUT/(mode+'-fonts.json'),fonts)
    await page.evaluate("()=>document.querySelector('.note-workspace').scrollTo({top:0,behavior:'instant'})")
    m=await capture(page,'active-toolbar-2x-'+mode)
    check('active-'+mode+'-2x-text',fonts['complete'],{'root':fonts['rootFontSize']})
    check('active-'+mode+'-no-overflow',m['scrollWidth']<=390,m['scrollWidth'])
    check('active-'+mode+'-controls',len(m['controls'])==4 and all(v['width']>=44 and v['height']>=44 for v in m['controls']),m['controls'])
    more=page.get_by_role('button',name='更多格式',exact=True)
    await more.click();await capture(page,'active-toolbar-2x-'+mode+'-format-menu')
    check('active-'+mode+'-format-menu-operable',await more.get_attribute('aria-expanded')=='true')
    await page.keyboard.press('Escape');await page.evaluate('()=>window.__t248.restoreText()')
   await page.set_viewport_size({'width':1440,'height':960})
   native=await H.export_native(page,OUT/'after-format-menu.zip')
   comparison=compare_native(H.archive(H.FIXTURE),native);H.save_json(OUT/'native-comparison.json',comparison)
   check('text-modes-retain-native-values',comparison['completeNoteFieldsEqual'] and comparison['allOriginalBytesEqual'] and comparison['captureDraftsEqual'],comparison)
   report['complete']=True
  finally:
   if c or server:await close(c,server)
   save()
asyncio.run(run())
