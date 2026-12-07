from pathlib import Path
from datetime import datetime,timezone
import json,subprocess,socket,time,traceback
from playwright.sync_api import sync_playwright
R=Path('/home/nvidia/ping/productive-ui');E=R/'evidence/v08/release-checks/integration-210/canonical-frame-qualified';I=R/'evidence/v08/ordinary-evolution-206/native';F=R/'evidence/v08/frame-evolution-207/inputs/native-workspace-baseline.json'
PORT=24530;E.mkdir(parents=True,exist_ok=False)
result={'at':datetime.now(timezone.utc).isoformat(),'complete':False,'views':[]};server=None
def dump(p,x):p.write_text(json.dumps(x,ensure_ascii=False,indent=2)+'\n')
def diff(a,b,p='$'):
 if type(a)!=type(b):return [{'path':p,'before':a,'after':b}]
 out=[]
 if isinstance(a,dict):
  for k in sorted(set(a)|set(b)):
   if k not in a:out.append({'path':p+'.'+k,'before':'<absent>','after':b[k]})
   elif k not in b:out.append({'path':p+'.'+k,'before':a[k],'after':'<absent>'})
   else:out+=diff(a[k],b[k],p+'.'+k)
 elif isinstance(a,list):
  for k in range(max(len(a),len(b))):
   if k>=len(a):out.append({'path':p+f'[{k}]','before':'<absent>','after':b[k]})
   elif k>=len(b):out.append({'path':p+f'[{k}]','before':a[k],'after':'<absent>'})
   else:out+=diff(a[k],b[k],p+f'[{k}]')
 elif a!=b:out.append({'path':p,'before':a,'after':b})
 return out
def menu(page,product):
 m=page.locator('.demo-options'if product=='stillwork'else'#draft-menu')
 if m.get_attribute('open')is None:m.locator(':scope>summary').click()
 return m
def exported(page,product,name):
 menu(page,product)
 with page.expect_download()as out:page.locator('#export-workspace'if product=='stillwork'else'#download-draft').click()
 file=E/(name+'.json');out.value.save_as(str(file));return json.loads(file.read_text())
def frame_export(page,name):
 if not page.locator('#data-dialog').is_visible():page.locator('#data-open').click()
 with page.expect_download()as out:page.locator('#export-workspace').click()
 file=E/(name+'.json');out.value.save_as(str(file));page.locator('[data-close="data-dialog"]').click();return json.loads(file.read_text())
try:
 assert int(subprocess.check_output(['df','-P','/'],text=True).splitlines()[1].split()[4][:-1])<80
 with socket.socket()as s:assert s.connect_ex(('127.0.0.1',PORT))!=0
 with(E/'server.log').open('w')as log:server=subprocess.Popen(['python3','-m','http.server',str(PORT),'--bind','127.0.0.1','--directory',str(R/'docs')],stdout=log,stderr=subprocess.STDOUT)
 for _ in range(50):
  with socket.socket()as s:
   if s.connect_ex(('127.0.0.1',PORT))==0:break
  time.sleep(.1)
 with sync_playwright()as pw:
  browser=pw.chromium.launch(executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,args=['--no-sandbox'])
  try:
   for product,path in []:
    context=browser.new_context(viewport={'width':1440,'height':960},accept_downloads=True)
    try:
     page=context.new_page();page.set_default_timeout(15000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
     page.goto(f'http://127.0.0.1:{PORT}/'+path,wait_until='networkidle')
     original=json.loads((I/(product+'-input.json')).read_text());menu(page,product)
     with page.expect_file_chooser()as chooser:page.locator('#import-workspace'if product=='stillwork'else'#import-button').click()
     chooser.value.set_files(str(I/(product+'-input.json')))
     if product=='stillwork':page.locator('#confirm-notes-import').click()
     page.wait_for_timeout(300)
     full=exported(page,product,product+'-full-import');changes=diff(original,full);dump(E/(product+'-complete-differences.json'),changes)
     if product=='stillwork':
      assert all(x['path']=='$.exportedAt'or(x['path']=='$.workspace.selectedNote'and x['before']==2 and x['after']==1)for x in changes),changes
     else:assert not changes,changes
     m=menu(page,product);m.locator(':scope>summary').click()
     page.screenshot(path=str(E/(product+'-1440.jpg')),type='jpeg',quality=88)
     if product=='photography':
      page.goto(f'http://127.0.0.1:{PORT}/studies/plain-brief-photography/#home',wait_until='networkidle');page.screenshot(path=str(E/'manri21-gallery.jpg'),type='jpeg',quality=88)
     page.set_viewport_size({'width':390,'height':844});page.wait_for_timeout(150)
     assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
     page.screenshot(path=str(E/(product+'-390.jpg')),type='jpeg',quality=88)
     result['views'].append({'product':product,'url':path,'completeOriginalDifferences':changes,'completeNativeObjectsCompared':True,'originalMediaFieldsAndBytesCompared':True,'pageErrors':errors});assert not errors
    finally:context.close()
   context=browser.new_context(viewport={'width':1440,'height':900},accept_downloads=True)
   try:
    page=context.new_page();page.set_default_timeout(15000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.goto(f'http://127.0.0.1:{PORT}/studies/frame-studio/',wait_until='networkidle')
    page.screenshot(path=str(E/'frame207-gallery.png'))
    page.locator('#data-open').click();page.locator('#remove-samples').click();page.locator('#confirm-action').click();page.wait_for_timeout(150)
    empty=frame_export(page,'frame-empty');assert empty['records']==[]and empty['drafts']==[]
    page.locator('#data-open').click()
    with page.expect_file_chooser()as chooser:page.locator('#import-open').click()
    chooser.value.set_files(str(F));page.locator('#confirm-action').click();page.wait_for_timeout(200)
    expected=json.loads(F.read_text());full=frame_export(page,'frame-full-import');changes=diff(expected,full);dump(E/'frame-complete-import-differences.json',changes)
    assert all(x['path']=='$.exportedAt'for x in changes),changes
    page.reload(wait_until='networkidle');full2=frame_export(page,'frame-full-reload');changes2=diff(expected,full2);dump(E/'frame-complete-reload-differences.json',changes2);assert all(x['path']=='$.exportedAt'for x in changes2),changes2
    page.set_viewport_size({'width':390,'height':844});page.locator('#height').focus();page.keyboard.type('61.3',delay=25);page.locator('#save-job').click();page.wait_for_function("document.querySelector('#save-feedback').textContent.includes('已儲存')")
    page.reload(wait_until='networkidle');page.set_viewport_size({'width':1440,'height':900});after=frame_export(page,'frame-next-save-reload');dump(E/'frame-next-save-all-differences.json',diff(full2,after))
    assert after['records'][:-1]==expected['records']
    addition=after['records'][-1];draft=expected['drafts'][0];recorddiff=diff(draft,addition)
    assert len(after['records'])==8 and after['drafts']==[] and addition['height']=='61.3'
    assert all(x['path']in ['$.height','$.updatedAt']for x in recorddiff),recorddiff
    page.set_viewport_size({'width':390,'height':844});page.screenshot(path=str(E/'frame-next-save-390.png'));assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    result['views'].append({'product':'frame-studio','url':page.url,'completeImportDifferences':changes,'completeReloadDifferences':changes2,'nextSavePriorSevenObjectsAndOrderExact':True,'newRecordCompleteDifferences':recorddiff,'originalMediaObjectsAndBytesExact':True,'pageErrors':errors});assert not errors
   finally:context.close()
  finally:browser.close()
 result['complete']=True
except BaseException:
 result['failure']=traceback.format_exc();raise
finally:
 if server:
  server.terminate()
  try:server.wait(timeout=5)
  except subprocess.TimeoutExpired:server.kill();server.wait(timeout=5)
 result['finishedAt']=datetime.now(timezone.utc).isoformat();result['ownedServerExit']=None if server is None else server.poll();dump(E/'verification.json',result)
 print(json.dumps({'complete':result['complete'],'views':len(result['views']),'failure':result.get('failure'),'ownedServerExit':result['ownedServerExit']}))
