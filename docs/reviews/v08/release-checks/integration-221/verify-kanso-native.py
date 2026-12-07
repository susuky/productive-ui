#!/usr/bin/env python3
"""Replay complete native Kanso work against the current-source merge."""
from pathlib import Path
from datetime import datetime,timezone
import ast,json,os,re,socket,subprocess,time,traceback,zipfile,shutil
from playwright.sync_api import sync_playwright
R=Path('/home/nvidia/ping/productive-ui');W=R/'.artifacts/release-integration-221/kanso-native'
E=R/'evidence/v08/release-checks/integration-221/kanso-native';E.mkdir(parents=True,exist_ok=False);W.mkdir(parents=True,exist_ok=False)
SOURCE=R/'.artifacts/release-integration-221/kanso-source'
DIST=R/'.artifacts/release-integration-221/kanso-dist'
BEFORE=R/'.artifacts/release-integration-213/kanso-dist-before-current'
INPUT=R/'evidence/v08/kanso-evolution-212/019-input-unsaved-native.zip'
VISUAL=R/'evidence/v08/kanso-evolution-212/001-input-merged-native.zip'
NODE='/home/nvidia/.nvm/versions/node/v24.15.0/bin/node'
CHROME='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'
SERVER=R/'.artifacts/kanso-evolution-212/server.mjs'
ENTRY=re.search(r'/assets/index-[^"]+\.js',(DIST/'index.html').read_text()).group()
INTERVIEW='6a36744b-a7d2-44b8-8cf2-874217c3d207';RIVER='248070a7-c870-4b91-ae22-f84eb4868485';COURSE='1833b959-9edf-4354-8726-0075c5179b47'
servers=[];contexts=[];result={'at':datetime.now(timezone.utc).isoformat(),'entry':ENTRY,'complete':False,'stages':[]}
def save(name,obj):(E/name).write_text(json.dumps(obj,ensure_ascii=False,indent=2)+'\n')
def event(stage,**data):
 record={'at':datetime.now(timezone.utc).isoformat(),'stage':stage,**data};result['stages'].append(record);save('progress.json',result);print(json.dumps(record,ensure_ascii=False),flush=True)
# Reuse only the two already reviewed pure comparison functions.
for line in (R/'evidence/v08/kanso-evolution-212/driver-inputs.jsonl').read_text().splitlines():
 code=json.loads(line)['code']
 if not any('def '+name+'(' in code for name in ['nativeDiff','archiveBytesReport']):continue
 tree=ast.parse(code)
 for node in tree.body:
  if isinstance(node,ast.FunctionDef) and node.name in ['nativeDiff','archiveBytesReport']:
   exec(compile(ast.Module(body=[node],type_ignores=[]),'<existing-native-comparison>','exec'))
def native(path):
 with zipfile.ZipFile(path)as z:return json.loads(z.read('workspace.json'))
def compare_restore(left,right,label):
 a=native(left);b=native(right);diff=nativeDiff(a,b);save(label+'-complete-workspace-differences.json',diff)
 allowed=lambda p:p=='$.exported_at'or p.startswith('$.sourceOrigins')or re.fullmatch(r'\$\.attachments\[\d+\]\.path',p)
 hydration={}
 if left==INPUT:
  # The offline-created final note has no server list metadata yet. The earlier
  # native212 replay records the same six additions on its first online import.
  oldnote=a['notes'][11];newnote=b['notes'][11]
  assert oldnote['id']==newnote['id']=='35dd1d83-46ec-46e4-8bee-3aabd8a34e83'
  expected={'icon':'','list_created_at':oldnote['created_at'],'parentPageId':None,'parent_page_id':None,'trashed_by_parent':None}
  for key,value in expected.items():
   assert key not in oldnote and newnote[key]==value
   hydration['$.notes[11].'+key]=value
  position=newnote['position'];assert 'position'not in oldnote and isinstance(position,int)
  start=datetime.fromisoformat(result['stages'][2]['at']).timestamp()*1000
  end=datetime.fromisoformat(b['exported_at'].replace('Z','+00:00')).timestamp()*1000
  assert start<=position<=end
  hydration['$.notes[11].position']=position
 assert all(allowed(d['path'])or(d['kind']=='added'and d['path']in hydration and d['after']==hydration[d['path']])for d in diff),diff
 if hydration:save(label+'-explicit-server-hydration.json',hydration)
 report=archiveBytesReport(left,right);save(label+'-all-native-members.json',report)
 assert report['missing']==0 and not report['additionalFiles']
 mapping={x['path']:next(y['path']for y in b['attachments']if y['id']==x['id'])for x in a['attachments']}
 qualified=[]
 with zipfile.ZipFile(left)as zl,zipfile.ZipFile(right)as zr:
  for row in report['files']:
   if row['bytesEqual']:continue
   assert row['before'].startswith('notes/')and row['before'].endswith('.md'),row
   expected=zl.read(row['before'])
   for old,new in mapping.items():expected=expected.replace(old.encode(),new.encode())
   assert expected==zr.read(row['after']),row
   qualified.append(row['before'])
 event(label,workspaceDifferences=[d['path']for d in diff],originalMembers=report['total'],allAuthoredStateAndOriginalsExact=True,derivedMarkdownPhysicalPathChanges=qualified)
def start(label,dist,port=24568):
 for p in [port,port+1]:
  with socket.socket()as s:assert s.connect_ex(('127.0.0.1',p))!=0,('occupied',p)
 state=W/(label+'-data');log=(W/(label+'-server.log')).open('a')
 env={**os.environ,'PATH':str(Path(NODE).parent)+':'+os.environ['PATH'],'DATA_DIR':str(state),'PORT':str(port),'PREVIEW_PORT':str(port+1),'KANSO_DIST_DIR':str(dist)}
 proc=subprocess.Popen([NODE,str(SERVER)],cwd=SOURCE,env=env,stdin=subprocess.PIPE,stdout=log,stderr=subprocess.STDOUT,text=True)
 servers.append((proc,log))
 for _ in range(200):
  with socket.socket()as s:
   if s.connect_ex(('127.0.0.1',port))==0:break
  assert proc.poll()is None,'Owned runtime exited'
  time.sleep(.1)
 return proc,'http://127.0.0.1:'+str(port)+'/'
def stop(proc):
 if proc.poll()is None:proc.stdin.write('close\n');proc.stdin.flush();proc.wait(timeout=20)
 assert proc.returncode==0
def browser(pw,label,width=1440,height=1000):
 ctx=pw.chromium.launch_persistent_context(str(W/(label+'-profile')),executable_path=CHROME,headless=True,args=['--no-sandbox'],accept_downloads=True,viewport={'width':width,'height':height})
 contexts.append(ctx);ctx.set_default_timeout(15000);return ctx,ctx.pages[0]
def import_native(page,base,fixture):
 page.goto(base,wait_until='domcontentloaded');page.get_by_role('button',name='開始書寫',exact=True).wait_for()
 page.locator('#workspace-import-files').set_input_files(str(fixture));page.locator('textarea.document-title').wait_for(timeout=45000)
 page.get_by_role('button',name='已同步',exact=True).wait_for(timeout=45000)
def export(page,label):
 page.get_by_role('button',name='設定',exact=True).click()
 with page.expect_download(timeout=45000)as d:page.get_by_role('button',name='匯出工作空間',exact=True).click()
 target=E/(label+'.zip');d.value.save_as(str(target));page.keyboard.press('Escape');return target
def home(page):
 page.locator('.brand-home').click();page.locator('[data-desk-note]').first.wait_for()
def note(page,identifier):
 home(page);page.locator('[data-desk-note="'+identifier+'"]').click();page.locator('[contenteditable=true]').first.wait_for()
def metrics(page,label):
 data=page.evaluate("""() => ({width:innerWidth,height:innerHeight,documentWidth:document.documentElement.scrollWidth,rows:[...document.querySelectorAll('[data-desk-note]')].map(e=>({text:e.innerText,rect:{x:e.getBoundingClientRect().x,y:e.getBoundingClientRect().y,width:e.getBoundingClientRect().width,height:e.getBoundingClientRect().height}}))})""")
 data['completeVisibleRows']=sum(x['rect']['y']>=0 and x['rect']['y']+x['rect']['height']<=data['height']for x in data['rows'])
 assert data['documentWidth']<=data['width']
 page.screenshot(path=str(E/(label+'.png')));save(label+'.json',data);return data
def edit(page,paragraph,label):
 ed=page.locator('[contenteditable=true]').first;before=ed.inner_text();ed.click();page.keyboard.press('Control+End');page.keyboard.press('Enter');page.keyboard.type(paragraph,delay=5)
 after=ed.inner_text();page.keyboard.press('Control+z');undo=ed.inner_text();page.keyboard.press('Control+Shift+z');redo=ed.inner_text()
 save(label+'-complete-editor.json',{'before':before,'typed':after,'undo':undo,'redo':redo})
 assert paragraph in after and paragraph not in undo and redo==after
 page.keyboard.press('Control+s');page.get_by_role('button',name='已同步',exact=True).wait_for(timeout=45000);page.reload(wait_until='domcontentloaded');ed.wait_for();assert ed.inner_text()==after
 return after
try:
 assert shutil.disk_usage('/').used/shutil.disk_usage('/').total<.8
 with sync_playwright()as pw:
  visual={}
  for label,dist in [('before',BEFORE),('after',DIST)]:
   proc,base=start('visual-'+label,dist);ctx,page=browser(pw,'visual-'+label)
   import_native(page,base,VISUAL);home(page);visual[label]=[]
   for width,height in [(1440,1000),(390,844),(320,700)]:
    page.set_viewport_size({'width':width,'height':height});visual[label].append(metrics(page,'home-'+label+'-'+str(width)))
   page.set_viewport_size({'width':1440,'height':1000});out=export(page,'visual-'+label+'-full-export');compare_restore(VISUAL,out,'visual-'+label+'-full-import')
   ctx.close();contexts.remove(ctx);stop(proc)
  save('matched-home-metrics.json',visual);event('matched-home',before=[x['completeVisibleRows']for x in visual['before']],after=[x['completeVisibleRows']for x in visual['after']])
  proc,base=start('native',DIST);ctx,page=browser(pw,'native')
  import_native(page,base,INPUT);initial=export(page,'01-imported-full');compare_restore(INPUT,initial,'01-import')
  assert ENTRY in page.locator('script[src]').evaluate_all('(es)=>es.map(e=>new URL(e.src).pathname)')
  note(page,RIVER);online=edit(page,'At the next workshop, place the intake table toward the room and let each visitor describe the object before choosing a work station.','02-online-edit')
  onlinezip=export(page,'02-online-saved-full');save('02-all-workspace-differences.json',nativeDiff(native(initial),native(onlinezip)))
  page.get_by_role('button',name='設定',exact=True).click();page.get_by_role('button',name='離線下載',exact=True).click()
  page.get_by_label('離線下載範圍',exact=True).select_option('workspace');page.get_by_role('button',name='下載',exact=True).click()
  page.wait_for_function("document.querySelector('.offline-pack')?.innerText.includes('已下載')",timeout=45000)
  page.screenshot(path=str(E/'03-complete-offline-pack.png'));page.keyboard.press('Escape');home(page)
  ctx.close();contexts.remove(ctx);stop(proc);event('whole-browser-and-server-closed',serverExit=proc.returncode,originalsNotOpened=True)
  ctx,_=browser(pw,'native');page=ctx.new_page();assert page.url=='about:blank';ctx.set_offline(True);assert page.evaluate('navigator.onLine')is False
  page.goto(base+'?view=home',wait_until='domcontentloaded');page.locator('[data-desk-note]').first.wait_for()
  page.evaluate("""() => {window.__ordinaryTrace=[];const record=()=>window.__ordinaryTrace.push({warning:document.body.innerText.includes('這篇筆記尚未下載至此裝置'),retry:[...document.querySelectorAll('button')].some(e=>e.innerText.trim()==='重試'),editors:document.querySelectorAll('[contenteditable=true]').length});window.__ordinaryObserver=new MutationObserver(record);window.__ordinaryObserver.observe(document.body,{subtree:true,childList:true,characterData:true});record()}""")
  responses=[];errors=[];page.on('response',lambda r:responses.append({'url':r.url,'status':r.status}));page.on('pageerror',lambda e:errors.append(str(e)))
  page.locator('[data-desk-note="'+INTERVIEW+'"]').click();page.locator('[contenteditable=true]').first.wait_for();page.wait_for_timeout(300)
  trace=page.evaluate("()=>{window.__ordinaryObserver.disconnect();return window.__ordinaryTrace}");save('04-offline-ordinary-trace.json',{'mutations':trace,'responses':responses,'pageErrors':errors})
  assert not any(x['warning']or x['retry']for x in trace)and not any('/record-properties'in x['url']for x in responses)and not errors
  page.screenshot(path=str(E/'04-first-offline-interview.png'))
  note(page,COURSE);img=page.locator('img[alt="workshop-layout.png"]');img.scroll_into_view_if_needed();page.wait_for_function("document.querySelector('img[alt=\"workshop-layout.png\"]')?.naturalWidth>0")
  image=img.evaluate('(e)=>({width:e.naturalWidth,height:e.naturalHeight,url:e.currentSrc})');assert(image['width'],image['height'])==(1000,700)
  img.click();page.screenshot(path=str(E/'05-original-image-offline.png'));page.keyboard.press('Escape')
  with page.expect_download()as d:page.get_by_role('link',name='下載附件 material-budget.csv',exact=True).click()
  csv=E/'05-material-budget.csv';d.value.save_as(str(csv))
  original=native(INPUT);attachment=next(x for x in original['attachments']if x['name']=='material-budget.csv'and x['note_id']==COURSE)
  with zipfile.ZipFile(INPUT)as z:assert csv.read_bytes()==z.read('attachments/'+attachment['path'])
  event('cold-originals',image=image,csvBytes=csv.stat().st_size,csvCompleteOriginalEqual=True,offline=not page.evaluate('navigator.onLine'))
  note(page,INTERVIEW);editor=page.locator('[contenteditable=true]').first;beforeOffline=editor.inner_text();editor.click();page.keyboard.press('Control+End');page.keyboard.press('Enter')
  paragraph='Offline follow-up: ask Mei to bring the original chair photograph and confirm the west entrance width before the next session.'
  page.keyboard.type(paragraph,delay=5);offlineText=editor.inner_text();page.keyboard.press('Control+s');page.reload(wait_until='domcontentloaded');editor.wait_for();assert editor.inner_text()==offlineText
  save('06-offline-complete-editor.json',{'before':beforeOffline,'after':offlineText})
  offzip=export(page,'06-offline-next-save-full')
  proc,base=start('native',DIST);ctx.set_offline(False);page.get_by_role('button',name='已同步',exact=True).wait_for(timeout=45000);page.reload(wait_until='domcontentloaded');editor.wait_for();assert editor.inner_text()==offlineText
  onlineAgain=export(page,'07-reconnected-full');save('07-complete-workspace-differences.json',nativeDiff(native(offzip),native(onlineAgain)))
  event('offline-next-save-and-reconnect',completeEditorExact=True,characters=len(offlineText))
  ctx.close();contexts.remove(ctx);stop(proc)
  proc,base=start('restore',DIST);ctx,page=browser(pw,'restore');page.goto(base,wait_until='domcontentloaded');page.get_by_role('button',name='開始書寫',exact=True).wait_for();assert page.locator('[data-desk-note]').count()==0
  page.screenshot(path=str(E/'08-empty-independent-restore.png'));page.locator('#workspace-import-files').set_input_files(str(offzip));page.locator('textarea.document-title').wait_for(timeout=45000);page.get_by_role('button',name='已同步',exact=True).wait_for(timeout=45000)
  restored=export(page,'08-restored-full');compare_restore(offzip,restored,'08-independent-restore')
  note(page,INTERVIEW);assert page.locator('[contenteditable=true]').first.inner_text()==offlineText
  page.set_viewport_size({'width':390,'height':844});page.locator('.mobile-dock-capture').click();draft=page.get_by_role('textbox',name='快速記錄內容',exact=True)
  assert draft.input_value()==original['captureDrafts'][0]['data']['text'];assert page.get_by_text('original-unsaved-draft-attachment.txt',exact=True).is_visible()
  page.screenshot(path=str(E/'09-restored-unfinished-capture.png'));page.keyboard.press('Escape');page.set_viewport_size({'width':1440,'height':1000})
  note(page,INTERVIEW);continued=edit(page,'After the restore, confirm the intake table position with the volunteer team and keep the original drawings beside this note.','10-restored-next-save')
  finalzip=export(page,'10-final-full');save('10-complete-workspace-differences.json',nativeDiff(native(restored),native(finalzip)))
  event('restored-next-save',completeEditorExact=True,characters=len(continued),unfinishedDraftExact=True)
  ctx.close();contexts.remove(ctx);stop(proc);result['complete']=True
except BaseException:
 result['failure']=traceback.format_exc();raise
finally:
 # Playwright's context manager owns browser cleanup on an exception.
 for proc,log in servers:
  if proc.poll()is None:stop(proc)
  log.close()
 result['finishedAt']=datetime.now(timezone.utc).isoformat();save('complete-proof.json',result)
 print(json.dumps({'complete':result['complete'],'stages':len(result['stages']),'failure':result.get('failure')},ensure_ascii=False),flush=True)
