#!/usr/bin/env python3
"""Matched UI replay of the independent reviewer's native six-note workspace."""
from pathlib import Path
R=Path('/home/nvidia/ping/productive-ui')
prelude=(R/'docs/reviews/v08/kanso-refinement-48/04-native-workflows.py').read_text().split('context=None;imported_context=None')[0]
exec(compile(prelude.replace('kanso-refinement-48/workflows-01','kanso-refinement-59/native-replay',1),'native-helpers','exec'))
ART=R/'.artifacts/kanso-refinement-59'
ARCHIVE=R/'evidence/v08/daily-cold-55/kanso-native-source-kanso-workspace.zip'
with zipfile.ZipFile(ARCHIVE) as archive: ORIGINAL=json.loads(archive.read('workspace.json'))
MAIN='df3fb476-648a-46ec-9ac7-f579fcc117e4'
CHILD='eafce374-ffcf-42be-8230-59e7e18ff561'
MAIN_TITLE=next(n['title'] for n in ORIGINAL['notes'] if n['id']==MAIN)
contexts=[];owned=[]
def runtime(name,port,dist):
 env=os.environ.copy();env.update(KANSO_REVIEW_SOURCE=str(ART/'source'),KANSO_V08_DIST=str(dist),KANSO_V08_DATA=str(ART/('data-v2-'+name)),KANSO_V08_PORT=str(port),KANSO_V08_PREVIEW=str(port+1))
 log_file=(EV/(name+'-runtime.log')).open('w')
 process=subprocess.Popen(['node',str(R/'docs/reviews/v08/kanso-refinement-42/empty-fixture.mjs')],env=env,cwd=R,stdout=log_file,stderr=subprocess.STDOUT,start_new_session=True)
 owned.append((process,log_file));base='http://127.0.0.1:'+str(port)
 for _ in range(200):
  if process.poll() is not None:raise RuntimeError(name+' runtime exited')
  try:
   with urllib.request.urlopen(base,timeout=1) as response:
    if response.status==200:return base
  except Exception:pass
  time.sleep(.2)
 raise RuntimeError(name+' runtime not ready')
def screenshot(page,name):
 page.evaluate('document.fonts.ready');page.wait_for_timeout(180)
 page.screenshot(path=str(EV/(name+'.jpg')),quality=90)
 save(name,{'url':page.url,'viewport':page.viewport_size,'text':page.locator('body').inner_text()})
def native_equal(page,base,name):
 path,workspace=export_workspace(page,name);page.keyboard.press('Escape')
 expected=json.loads(json.dumps(ORIGINAL));actual=json.loads(json.dumps(workspace))
 envelope={key:{'source':expected.pop(key,None),'current':actual.pop(key,None)} for key in ['exported_at','sourceOrigins']}
 diff=differences(expected,actual)
 with zipfile.ZipFile(ARCHIVE) as first,zipfile.ZipFile(path) as second:
  entries=set(first.namelist())|set(second.namelist())
  bytes_diff=[name for name in sorted(entries) if name!='workspace.json' and (name not in first.namelist() or name not in second.namelist() or first.read(name)!=second.read(name))]
 out={'differences':diff,'otherArchiveEntriesDifferent':bytes_diff,'envelope':envelope,'notes':len(workspace['notes'])}
 save(name+'-comparison',out);assert not diff and not bytes_diff,out
 return out
def create_from_desk(page,base,name,keyboard=False):
 page.goto(base+'/?note='+CHILD,wait_until='networkidle')
 page.get_by_role('textbox',name='筆記內容',exact=True).wait_for()
 # Follow the existing parent collection, just as the independent author did.
 parent=page.get_by_role('button',name=MAIN_TITLE,exact=True)
 if parent.count():parent.first.click();page.wait_for_timeout(250)
 labels=page.locator('.new-note-control .primary-button').all_text_contents()
 screenshot(page,name+'-parent-scope')
 page.set_viewport_size({'width':390,'height':780});page.wait_for_timeout(150)
 page.get_by_role('button',name='探索工作區',exact=True).click()
 page.locator('.knowledge-desk').wait_for(state='visible')
 if keyboard:page.set_viewport_size({'width':1440,'height':1000});page.wait_for_timeout(180)
 desk=page.locator('.knowledge-desk')
 search=desk.get_by_role('textbox',name='搜尋全部知識');search.fill('')
 action=desk.locator('.desk-create');label=action.get_attribute('aria-label');title=action.get_attribute('title')
 if keyboard:page.keyboard.press('Control+n')
 else:action.click()
 field=page.get_by_role('textbox',name='筆記標題',exact=True);field.wait_for()
 field.fill('Independent root note — '+name)
 page.get_by_role('textbox',name='筆記內容',exact=True).click()
 paste(page,'A separate root note, with no implicit parent. 獨立筆記。')
 wait_saved(page)
 note_id=page.url.split('note=')[-1].split('&')[0]
 note=page.request.get(base+'/api/notes/'+note_id).json()
 assert note.get('id')==note_id,note
 save(name+'-created-note',note);screenshot(page,name+'-created')
 return {'parentScopeLabels':labels,'deskLabel':label,'deskTitle':title,'id':note_id,'parentPageId':note.get('parentPageId'),'notebook_id':note.get('notebook_id'),'keyboard':keyboard}
result={'passed':False,'cases':{}}
with sync_playwright() as pw:
 try:
  for name,port,dist in [('before',22259,R/'.artifacts/kanso-clipboard-49/dist-integrated-external-links'),('after',22261,ART/'dist')]:
   result['stage']=name+'-import'
   base=runtime(name,port,dist)
   context=pw.chromium.launch_persistent_context(str(ART/('profile-v2-'+name)),executable_path=CHROME,headless=True,args=['--no-sandbox','--disable-dev-shm-usage'],viewport={'width':1440,'height':1000},accept_downloads=True,permissions=['clipboard-read','clipboard-write'])
   contexts.append(context);page=context.new_page();page.set_default_timeout(15000)
   errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
   page.goto(base,wait_until='networkidle')
   import_workspace(page,base,ARCHIVE,6)
   record={'errors':errors};result['cases'][name]=record
   result['stage']=name+'-list-search'
   page.goto(base+'/?view=list&scope=all',wait_until='networkidle')
   page.get_by_role('textbox',name='搜尋筆記',exact=True).fill('Éclat')
   row=page.locator('.note-row[data-list-note-id="'+MAIN+'"]');row.wait_for()
   page.wait_for_timeout(700)
   record['listExcerpt']=row.inner_text();record['listMatchesDeepTerm']='Éclat' in record['listExcerpt']
   screenshot(page,name+'-list-deep-search')
   row.locator('.note-open').click();page.get_by_role('textbox',name='筆記內容',exact=True).wait_for();page.wait_for_timeout(450)
   screenshot(page,name+'-opened-search-match')
   result['stage']=name+'-desk-search'
   page.goto(base+'/?view=home',wait_until='networkidle')
   desk=page.locator('.knowledge-desk');desk.wait_for(state='visible')
   desk.get_by_role('textbox',name='搜尋全部知識',exact=True).fill('Éclat')
   hit=desk.locator('[data-desk-note="'+MAIN+'"]');hit.wait_for();page.wait_for_timeout(700)
   record['deskExcerpt']=hit.inner_text();record['deskMatchesDeepTerm']='Éclat' in record['deskExcerpt']
   screenshot(page,name+'-desk-deep-search')
   record['native']=native_equal(page,base,name+'-full-native')
   result['stage']=name+'-destination'
   record['deskCreated']=create_from_desk(page,base,name)
   if name=='after':
    record['keyboardCreated']=create_from_desk(page,base,name+'-keyboard',True)
    assert record['listMatchesDeepTerm'] and record['deskMatchesDeepTerm'],record
    assert record['deskCreated']['parentPageId'] is None,record['deskCreated']
    assert record['keyboardCreated']['parentPageId'] is None,record['keyboardCreated']
    assert '新增子頁' in record['deskCreated']['parentScopeLabels'],record['deskCreated']
   context.close();contexts.remove(context)
  result['passed']=True
 except Exception as error:
  result['error']=str(error);result['traceback']=traceback.format_exc();print(result['traceback'],flush=True)
  try:screenshot(page,'failure')
  except Exception:pass
 finally:
  save('verification',result)
  for context in contexts:
   try:context.close()
   except Exception:pass
  for process,output in owned:
   process.terminate()
   try:process.wait(timeout=12)
   except subprocess.TimeoutExpired:process.kill();process.wait()
   output.close()
print(json.dumps(result,ensure_ascii=False,indent=2),flush=True)
raise SystemExit(0 if result['passed'] else 1)
