from pathlib import Path
from datetime import datetime,timezone
import json,base64,subprocess,socket,time,traceback
from playwright.sync_api import sync_playwright
R=Path('/home/nvidia/ping/productive-ui');E=R/'evidence/v08/release-checks/integration-200/ordinary-native-completion'
E.mkdir(parents=True,exist_ok=False)
I=R/'evidence/v08/ordinary-evolution-199/original-inputs'
PORT=24450
with socket.socket()as s:assert s.connect_ex(('127.0.0.1',PORT))!=0
def dump(path,obj):path.write_text(json.dumps(obj,ensure_ascii=False,indent=2)+'\n')
def diff(a,b,p='$'):
 out=[]
 if type(a)!=type(b):return [{'path':p,'before':a,'after':b}]
 if isinstance(a,dict):
  for k in sorted(set(a)|set(b)):
   if k not in a:out.append({'path':p+'.'+k,'before':'<absent>','after':b[k]})
   elif k not in b:out.append({'path':p+'.'+k,'before':a[k],'after':'<absent>'})
   else:out.extend(diff(a[k],b[k],p+'.'+k))
 elif isinstance(a,list):
  for k in range(max(len(a),len(b))):
   if k>=len(a):out.append({'path':p+f'[{k}]','before':'<absent>','after':b[k]})
   elif k>=len(b):out.append({'path':p+f'[{k}]','before':a[k],'after':'<absent>'})
   else:out.extend(diff(a[k],b[k],p+f'[{k}]'))
 elif a!=b:out.append({'path':p,'before':a,'after':b})
 return out
def menu(page,product):
 m=page.locator('.demo-options'if product=='stillwork'else'#draft-menu')
 if m.get_attribute('open')is None:m.locator(':scope > summary').click()
 return m
def native_import(page,product,file):
 menu(page,product)
 with page.expect_file_chooser()as c:page.locator('#import-workspace'if product=='stillwork'else'#import-button').click()
 c.value.set_files(str(file))
 if product=='stillwork':page.locator('#confirm-notes-import').click()
 page.wait_for_timeout(150)
def export(page,product,file):
 menu(page,product)
 with page.expect_download(timeout=15000)as d:page.locator('#export-workspace'if product=='stillwork'else'#download-draft').click()
 assert d.value.failure()is None
 d.value.save_as(file)
 return json.loads(file.read_text())
def media(obj,product):
 entries=obj['clientReferences']if product=='manri'else[f for n in obj['workspace']['notes']+obj['workspace']['noteDrafts']for f in n.get('attachments',[])]
 rows=[]
 for x in entries:
  data=base64.b64decode(x['dataURL' if product=='stillwork' else 'dataUrl'].split(',',1)[1]);source=I/'original-media'/x['name']
  assert source.is_file()and data==source.read_bytes(),x['name']
  rows.append({'name':x['name'],'bytes':len(data),'completeOriginalBytesEqual':True})
 return rows
result={'startedAt':datetime.now(timezone.utc).isoformat(),'views':[],'complete':False}
server=None
try:
 with(E/'server.log').open('w')as out:server=subprocess.Popen(['python3','-m','http.server',str(PORT),'--bind','127.0.0.1','--directory',str(R/'docs')],stdout=out,stderr=subprocess.STDOUT)
 for _ in range(30):
  with socket.socket()as s:
   if s.connect_ex(('127.0.0.1',PORT))==0:break
  time.sleep(.1)
 with sync_playwright()as pw:
  browser=pw.chromium.launch(executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,args=['--no-sandbox'])
  try:
   for product,path,version in [('manri','studies/plain-brief-photography/#inquiry',20),('manri','studies/plain-brief-photography/refinement-20/#inquiry',20)]:
    label=product+('-archive'if'refinement-'in path else'-canonical')
    context=browser.new_context(viewport={'width':1440,'height':900},accept_downloads=True)
    try:
     page=context.new_page();page.set_default_timeout(10000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
     page.goto(f'http://127.0.0.1:{PORT}/'+path,wait_until='networkidle')
     original=json.loads((I/(product+'-offline-final.json')).read_text())
     native_import(page,product,I/(product+'-offline-final.json'))
     exported=export(page,product,E/(label+'-imported-full.json'))
     changes=diff(original,exported);dump(E/(label+'-complete-differences.json'),changes)
     assert all(x['path']=='$.exportedAt'for x in changes),changes
     record={'label':label,'version':version,'url':page.url,'fullDifferences':changes,'originalMedia':media(exported,product)}
     if product=='manri':
      if page.locator('#draft-menu').get_attribute('open')is not None:page.locator('#draft-menu>summary').click()
      write_started=datetime.now(timezone.utc);field=page.locator('#notes');before=field.input_value();field.focus();field.press('Control+End');page.keyboard.type(' CHECK',delay=25)
      typed=field.input_value();assert typed==before+' CHECK'
      field.press('Control+z');undone=field.input_value();assert undone==before
      field.press('Control+Shift+z');redone=field.input_value();assert redone==typed
      field.press('Control+z');page.locator('#save-draft').click();page.reload(wait_until='networkidle')
      after=export(page,product,E/(label+'-native-undo-save-reload.json'))
      changes2=diff(original,after);dump(E/(label+'-undo-save-complete-differences.json'),changes2);assert {x['path']for x in changes2}=={'$.savedAt','$.updatedAt'},changes2
      write_finished=datetime.now(timezone.utc);assert all(write_started<=datetime.fromisoformat(x['after'].replace('Z','+00:00'))<=write_finished for x in changes2);record['postSaveTimestampTransitions']=changes2
      record['nativeUndo']={'completePhrase':' CHECK','oneUndoRestoresFullPriorField':True,'oneRedoRestoresWholeTypedField':True,'allAuthoredFieldsAfterReloadExact':True}
     else:
      panel=menu(page,product).locator('.demo-options-panel')
      geometry=panel.evaluate("e=>({rect:e.getBoundingClientRect().toJSON(),buttons:[...e.querySelectorAll('button')].filter(x=>x.getClientRects().length).map(x=>({text:x.textContent,rect:x.getBoundingClientRect().toJSON()}))})")
      record['transfer']=geometry
      assert len(geometry['buttons'])==4
     page.screenshot(path=str(E/(label+'-1440.jpg')),type='jpeg',quality=86)
     page.set_viewport_size({'width':390,'height':844});page.wait_for_timeout(100)
     assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
     page.screenshot(path=str(E/(label+'-390.jpg')),type='jpeg',quality=86)
     page.evaluate('navigator.serviceWorker.ready.then(()=>true)')
     page.wait_for_function('navigator.serviceWorker.controller!==null')
     cache=page.evaluate("async()=>{const k=await caches.keys();return await Promise.all(k.map(async key=>({key,requests:(await(await caches.open(key)).keys()).map(x=>x.url)})))}")
     dump(E/(label+'-cache.json'),cache)
     context.set_offline(True);page.reload(wait_until='domcontentloaded')
     restored=export(page,product,E/(label+'-offline-reloaded-full.json'))
     offlineDiff=diff(after,restored);dump(E/(label+'-offline-complete-differences.json'),offlineDiff)
     assert all(x['path']=='$.exportedAt'for x in offlineDiff),offlineDiff
     record.update({'offlinePathAssetsAndFullNativeExport':True,'offlineOriginalMedia':media(restored,product),'pageErrors':errors});assert not errors
     result['views'].append(record);dump(E/'verification.json',result)
    finally:context.close()
  finally:browser.close()
 result['complete']=True
except BaseException:
 result['failure']=traceback.format_exc()
 raise
finally:
 if server:
  server.terminate()
  try:server.wait(timeout=5)
  except subprocess.TimeoutExpired:server.kill();server.wait(timeout=5)
 result['finishedAt']=datetime.now(timezone.utc).isoformat();result['ownedServerExit']=None if server is None else server.poll()
 dump(E/'verification.json',result);print(json.dumps({'complete':result['complete'],'views':len(result['views']),'failure':result.get('failure'),'finishedAt':result['finishedAt']}))
