from pathlib import Path
import argparse,asyncio,json,os,socket,subprocess,sys,time,traceback,zipfile
from playwright.async_api import async_playwright
ROOT=Path('/home/nvidia/ping/productive-ui')
sys.path.insert(0,str(ROOT/'docs/reviews/v08/kanso-search-layout-229'))
import native_support_final as H
parser=argparse.ArgumentParser();parser.add_argument('variant',choices=['before','candidate']);parser.add_argument('--attempt',default='1')
args=parser.parse_args()
WORK=ROOT/'.artifacts/actual-integration-255'
STATE=WORK/('kanso-'+args.variant+'-'+args.attempt)
OUT=ROOT/'evidence/v08/actual-integration-255'/('kanso-'+args.variant+'-'+args.attempt)
DIST=ROOT/('.artifacts/actual-integration-255/before-dist' if args.variant=='before' else '.artifacts/actual-integration-255/kanso-dist')
PORT=25190 if args.variant=='before' else 25192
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
  self.p=subprocess.Popen([H.NODE,str(ROOT/'.artifacts/actual-integration-255/kanso-runtime-independent.mjs')],cwd=ROOT,env=env,stdout=self.log,stderr=subprocess.STDOUT,start_new_session=True)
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
   await H.import_native(page,BASE);await river(page)
   original=H.archive(H.FIXTURE)
   imported=await H.export_native(page,OUT/'native-imported.zip')
   comp=compare_native(original,imported);report['importComparison']=comp
   check('complete_original_note_values_and_originals',all([comp['completeNoteFieldsEqual'],comp['allOriginalMemberNamesRetained'],comp['allOriginalBytesEqual'],comp['captureDraftsEqual']]),comp)
   # The same original sentence is selected and replaced using the native editor.
   p=page.locator('[data-id="558e7180-f530-4daf-ae55-396f4c8b7c3e"] .bn-inline-content').last
   await p.click();await page.keyboard.press('Home');await page.keyboard.press('Shift+End')
   report['selectedText']=await page.evaluate('()=>getSelection().toString()')
   check('native_selection',report['selectedText']=='下一場補充：報到桌先向內轉十五度。',report['selectedText'])
   await page.keyboard.insert_text('下一場補充：報到桌先向內轉二十度。')
   await page.keyboard.press('Control+z')
   check('native_undo','十五度' in await p.inner_text())
   await page.keyboard.press('Control+Shift+z')
   check('native_redo','二十度' in await p.inner_text())
   await page.get_by_role('button',name='已同步',exact=True).wait_for(timeout=30000)
   for w,h in [(1440,960),(390,844),(390,667),(320,568)]:
    await page.set_viewport_size({'width':w,'height':h})
    await page.locator('.note-workspace').evaluate('(e)=>e.scrollTop=0')
    m=await capture(page,f'editor-{w}x{h}');check(f'no_overflow_{w}x{h}',m['scrollWidth']<=w+1,{'first':m['first'],'heading':m['heading'],'controls':m['controls']})
   for mode in ['root-included','descendants-only']:
    await page.set_viewport_size({'width':390,'height':667});await page.reload(wait_until='domcontentloaded');await page.locator('.bn-editor').wait_for()
    await page.locator('.note-workspace').evaluate('(e)=>e.scrollTop=0')
    sizes=await page.evaluate("""mode=>{
     const nodes=[...(mode==='root-included'?[document.documentElement]:[]),document.body,...document.body.querySelectorAll('*')].filter(e=>e instanceof HTMLElement&&!['SCRIPT','STYLE','LINK','META'].includes(e.tagName));
     const old=nodes.map(e=>({font:getComputedStyle(e).fontSize,line:getComputedStyle(e).lineHeight}));
     nodes.forEach((e,i)=>{e.style.setProperty('font-size',parseFloat(old[i].font)*2+'px','important');if(old[i].line!=='normal')e.style.setProperty('line-height',parseFloat(old[i].line)*2+'px','important')});
     return nodes.map((e,i)=>({tag:e.tagName,className:e.className,original:old[i],requested:{font:parseFloat(old[i].font)*2,line:parseFloat(old[i].line)*2},actual:{font:getComputedStyle(e).fontSize,line:getComputedStyle(e).lineHeight}}));
    }""",mode)
    H.save_json(OUT/(mode+'-font-metrics.json'),sizes)
    m=await capture(page,'text-200-'+mode);check('text200_'+mode,m['scrollWidth']<=391,{'heading':m['heading'],'controls':m['controls']})
   await page.set_viewport_size({'width':1440,'height':960});await page.reload(wait_until='domcontentloaded');await page.locator('.bn-editor').wait_for()
   await H.download_workspace(page,OUT)
   await search(page,'螺絲起子')
   before=await capture(page,'deep-reading-before-close');report['beforeClose']=before
   check('deep_search_visible',before['target']['y']>=48 and before['target']['bottom']<=960,before)
   await close(c,server);c=server=None
   server=Server();await server.ready();c,page=await launch(pw)
   await page.goto(BASE,wait_until='domcontentloaded');await page.locator('.bn-editor').wait_for();await page.wait_for_timeout(1200)
   firstcold=await capture(page,'first-online-cold-root');report['firstOnlineCold']=firstcold
   check('first_server_and_entire_browser_close_resume',firstcold['target']['y']>=48 and firstcold['target']['bottom']<=960 and abs(firstcold['target']['y']-before['target']['y'])<2,{'before':before['target'],'after':firstcold['target'],'storedBeforeClose':before['stored']})
   await search(page,'螺絲起子')
   before=await capture(page,'deep-reading-before-offline-close')
   await close(c,server);c=server=None
   # Cold root: start a new entire browser with connectivity disabled, no server.
   c,page=await launch(pw,offline=True)
   await page.goto(BASE,wait_until='domcontentloaded');await page.locator('.bn-editor').wait_for();await page.wait_for_timeout(1200)
   offline=await capture(page,'cold-root-offline');report['offlineCold']=offline
   check('offline_full_browser_close_reading_resume',offline['target']['y']>=48 and offline['target']['bottom']<=960 and abs(offline['target']['y']-before['target']['y'])<2,{'before':before['target'],'after':offline['target'],'scrollTop':offline['scrollTop'],'stored':offline['stored']})
   check('cold_saved_edit','二十度' in offline['text'])
   # Continue a real edit offline, Undo and Redo, then retain it for native transfer.
   target=page.locator('[data-id="74ec8bab-4f23-4e60-a300-098424dca67d"] .bn-inline-content').last
   await target.click();await page.keyboard.press('End');await page.keyboard.insert_text(' 下次把工具放在入口左側。')
   await page.keyboard.press('Control+z');check('offline_next_edit_undo','入口左側' not in await target.inner_text())
   await page.keyboard.press('Control+Shift+z');check('offline_next_edit_redo','入口左側' in await target.inner_text())
   await page.wait_for_timeout(900)
   offline_export=await H.export_native(page,OUT/'native-offline-edited.zip')
   comp=compare_native(imported,offline_export);report['offlineComparison']=comp
   check('offline_original_files_and_adjacent_draft_preserved',comp['allOriginalBytesEqual'] and comp['captureDraftsEqual'],comp)
   await close(c);c=None
   server=Server();await server.ready();c,page=await launch(pw)
   await page.goto(BASE,wait_until='domcontentloaded');await page.locator('.bn-editor').wait_for();await page.wait_for_timeout(1200)
   online=await capture(page,'cold-root-online');report['onlineCold']=online
   check('server_and_browser_cold_root_retains_reading',online['target']['y']>=48 and online['target']['bottom']<=960,online['target'])
   check('offline_next_edit_synced','入口左側' in online['text'])
   await search(page,'逆光');jump=await capture(page,'explicit-search-wins')
   point=await page.locator('[data-id="47a36a60-e12a-4eba-9d9d-a3d5d7d08c3c"] .bn-inline-content').last.bounding_box()
   check('explicit_search_wins',point['y']>=48 and point['y']<400,point)
   await search(page,'螺絲起子');sw=await capture(page,'before-ordinary-switch')
   await H.open_note(page,H.COURSE,H.COURSE_TITLE);await river(page)
   returned=await capture(page,'ordinary-switch-return')
   check('ordinary_note_switch_resumes',abs(returned['target']['y']-sw['target']['y'])<2,{'before':sw['target'],'after':returned['target']})
   await H.blank_typing_round_trip(page)
   check('adjacent_blank_undo_redo_reload',True)
   # Explicit source originals and every neighboring note must survive next edits.
   exported=await H.export_native(page,OUT/'native-final.zip')
   changes=[]
   for old in imported[0]['notes']:
    new=next(n for n in exported[0]['notes'] if n['id']==old['id'])
    if new['content']!=old['content']:changes.append(old['id'])
   check('only_target_note_content_changed',changes==[H.RIVER],changes)
   comp=compare_native(imported,exported);check('final_originals_and_capture_draft',comp['allOriginalBytesEqual'] and comp['captureDraftsEqual'],comp)
   await close(c,server);c=server=None
   # Restore the actual native export into a different empty browser and private state.
   restore=STATE/'restored';restore.mkdir()
   old_state=globals()['STATE'];globals()['STATE']=restore
   try:
    server=Server();await server.ready();c,page=await launch(pw)
    await page.goto(BASE,wait_until='domcontentloaded');await page.get_by_role('button',name='開始書寫',exact=True).wait_for()
    await page.locator('#workspace-import-files').set_input_files(str(OUT/'native-final.zip'))
    await page.locator('textarea.document-title').wait_for(timeout=60000);await river(page)
    imported_again=await H.export_native(page,OUT/'native-restored.zip')
    comp=compare_native(exported,imported_again);check('fresh_native_restore_complete_values',comp['completeNoteFieldsEqual'] and comp['allOriginalBytesEqual'] and comp['captureDraftsEqual'],comp)
    p=page.locator('[data-id="558e7180-f530-4daf-ae55-396f4c8b7c3e"] .bn-inline-content').last
    await p.click();await page.keyboard.press('End');await page.keyboard.insert_text(' 先試走一次。')
    await page.get_by_role('button',name='已同步',exact=True).wait_for(timeout=30000);await page.reload(wait_until='domcontentloaded');await page.locator('.bn-editor').wait_for()
    check('restored_workspace_next_edit_saved','先試走一次' in await page.locator('.bn-editor').inner_text())
    await capture(page,'restored-next-edit')
   finally:
    await close(c,server);c=server=None;globals()['STATE']=old_state
   report['complete']=True;check('no_page_errors',not report['pageErrors'],report['pageErrors'])
  except Exception:
   report['failure']=traceback.format_exc();save()
   if c and c.pages:
    try:await c.pages[-1].screenshot(path=str(OUT/'first-failure.png'))
    except:pass
   raise
  finally:
   if c or server:await close(c,server)
   save()
asyncio.run(run())
print(json.dumps({'complete':report.get('complete'), 'checks':len(report['checks']),'failed':[x['name'] for x in report['checks'] if not x['passed']],'result':str(OUT/'result.json')},ensure_ascii=False))
