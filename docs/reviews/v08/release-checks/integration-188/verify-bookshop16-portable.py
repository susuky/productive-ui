from pathlib import Path
from datetime import datetime,timezone
from playwright.sync_api import sync_playwright
import json,subprocess,base64,traceback
R=Path('/home/nvidia/ping/productive-ui')
E=R/'evidence/v08/release-checks/integration-188/bookshop16-portable'
W=R/'.artifacts/release-integration-188/bookshop16-portable'
ENTRY=W/'extracted/index.html'
ORIGINAL=R/'evidence/v08/ordinary-evolution-183/qualified/native/bk-b.json'
ORIG=json.loads(ORIGINAL.read_text());EXPECTED=ORIG['data']
CHROME='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'
events=[];lifecycle=[];checks=[]
def dump(name,data):(E/name).write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
def all_media(value,path='$'):
 out=[]
 if isinstance(value,dict):
  if isinstance(value.get('dataURL'),str) and value['dataURL'].startswith('data:image/'):
   raw=base64.b64decode(value['dataURL'].split(',',1)[1]);assert len(raw)==value['size']
   out.append({'path':path,'id':value['id'],'name':value['name'],'mime':value['type'],'bytes':len(raw),'lastModified':value['lastModified'],'width':value['width'],'height':value['height']})
  for k,v in value.items():out.extend(all_media(v,path+'.'+k))
 elif isinstance(value,list):
  for i,v in enumerate(value):out.extend(all_media(v,path+'['+str(i)+']'))
 return out
def export(p,name):
 p.keyboard.press('Escape');p.get_by_role('button',name='書目管理',exact=True).click();p.locator('dialog[open] [data-action=data]').click()
 with p.expect_download()as ev:p.get_by_role('button',name='匯出全部資料',exact=True).click()
 out=E/(name+'.json');ev.value.save_as(str(out));actual=json.loads(out.read_text())
 assert actual['data']==EXPECTED and actual['app']==ORIG['app'] and actual['version']==ORIG['version']
 a=dict(ORIG);b=dict(actual);before=a.pop('exportedAt');after=b.pop('exportedAt');assert a==b
 raw=out.read_bytes().replace(json.dumps(after).encode(),json.dumps(before).encode(),1)
 assert raw==ORIGINAL.read_bytes()
 media=all_media(actual);assert media==all_media(ORIG)
 p.keyboard.press('Escape')
 return {'file':str(out.relative_to(R)),'bytes':out.stat().st_size,'allFieldsOrderIDsRelationshipsEqual':True,'allBytesEqualAfterOnlyExportTimeReplacement':True,'naturalMetadata':[{'path':'$.exportedAt','before':before,'after':after}],'originalMedia':media}
def import_native(p,path):
 p.get_by_role('button',name='書目管理',exact=True).click();p.locator('dialog[open] [data-action=data]').click();p.locator('#backupFile').set_input_files(str(path))
 p.get_by_role('button',name='匯入並取代',exact=True).click()
 p.get_by_text('資料已匯入。書目、預留與草稿都已接續。',exact=True).wait_for()
 p.get_by_role('button',name='完成',exact=True).click()
def full_ui(p,label):
 p.get_by_role('button',name='逛書',exact=True).click()
 rendered=p.locator('#bookGrid .uploaded-cover img').evaluate_all('(es)=>es.map(e=>({src:e.getAttribute("src"),width:e.naturalWidth,height:e.naturalHeight}))')
 originals=[x['coverMedia']for x in EXPECTED['books']if x.get('cover')=='uploaded'and x.get('coverMedia')]
 assert len(rendered)==len(originals)
 assert sorted(x['src']for x in rendered)==sorted(x['dataURL']for x in originals)
 assert all(x['width']>0 and x['height']>0 for x in rendered)
 p.locator('.cart-button').click()
 cart=p.locator('#reservationForm').evaluate('(f)=>({fields:Object.fromEntries(new FormData(f)),items:[...f.querySelectorAll(".cart-row")].map(e=>({bookId:e.querySelector(".cart-title").dataset.id,qty:Number(e.querySelector("output").value)}))})')
 assert cart['fields']=={k:EXPECTED['draft'][k]for k in ['name','contact','pickupDate','notes']}
 assert cart['items']==EXPECTED['draft']['items']
 p.screenshot(path=str(E/(label+'-full-cart.jpg')),quality=86,full_page=True);p.keyboard.press('Escape')
 p.get_by_role('button',name='取書台',exact=True).click();p.locator('.customer-button').click()
 record=EXPECTED['reservations'][0]
 notes=p.locator('.full-notes').inner_text();assert notes==record['notes']
 visible=p.locator('dialog[open]').inner_text();assert record['pickup']['address']in visible and record['pickup']['hours']in visible
 with p.expect_download()as ev:p.locator('[data-action=receipt-download]').click()
 receipt=E/(label+'-receipt.txt');ev.value.save_as(str(receipt))
 if label!='first-offline-file':assert receipt.read_bytes()==(E/'first-offline-file-receipt.txt').read_bytes()
 p.keyboard.press('Escape');p.get_by_role('button',name='書目管理',exact=True).click()
 bd=EXPECTED['bookDraft'];p.locator('[data-action="edit-book"][data-id="'+bd['editingId']+'"]').click()
 pending=p.locator('#bookEditForm').evaluate('(f)=>Object.fromEntries(new FormData(f))')
 values={k:str(bd[k])for k in ['title','author','category','price','description','note','cover']}
 values['availability']='available'if bd['available']else('paused'if bd['visible']else'hidden')
 assert pending==values,(pending.keys(),values.keys())
 image=p.locator('.cover-editor-preview img');assert image.get_attribute('src')==bd['coverMedia']['dataURL']
 with p.expect_download()as ev:p.locator('.cover-original').click()
 downloaded=E/(label+'-'+bd['coverMedia']['name']);ev.value.save_as(str(downloaded))
 assert downloaded.read_bytes()==base64.b64decode(bd['coverMedia']['dataURL'].split(',',1)[1])
 p.screenshot(path=str(E/(label+'-full-book-draft.jpg')),quality=86,full_page=True)
 assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
 result={'phase':label,'cart':cart,'savedReservation':record,'savedNotesVisible':notes,'pendingBook':pending,'savedBook':next(x for x in EXPECTED['books']if x['id']==bd['editingId']),'completeNativeOriginalDownload':str(downloaded.relative_to(R)),'downloadBytes':downloaded.stat().st_size,'originalDownloadFullBytesEqual':True,'renderedOriginalCovers':len(rendered),'receipt':str(receipt.relative_to(R)),'receiptBytes':receipt.stat().st_size,'allActualFieldsEqual':True}
 dump(label+'-complete-ui-values.json',result);p.keyboard.press('Escape');return result
def main_pids(profile):
 lines=subprocess.check_output(['ps','-eo','pid=,args='],text=True).splitlines()
 return [int(x.strip().split(None,1)[0])for x in lines if len(x.strip().split(None,1))==2 and x.strip().split(None,1)[1].startswith(CHROME+' ')and str(profile)in x and '--type='not in x]
def launch(pw,profile,label,new):
 disk=subprocess.check_output(['df','-P','/'],text=True);assert int(disk.splitlines()[1].split()[4].strip('%'))<80
 if new:assert not profile.exists()
 c=pw.chromium.launch_persistent_context(str(profile),executable_path=CHROME,headless=True,viewport={'width':390,'height':844},accept_downloads=True,args=['--no-sandbox'])
 urls=[p.url for p in c.pages];assert all(x=='about:blank'for x in urls);c.set_offline(True)
 p=c.pages[0];p.set_default_timeout(15000)
 p.on('pageerror',lambda e:events.append({'phase':label,'type':'pageerror','message':str(e)}))
 pid=main_pids(profile);assert len(pid)==1
 state={'phase':label,'profile':str(profile),'pid':pid[0],'newProfile':new,'startPages':urls,'offlineBeforeFirstNavigation':True,'firstNavigation':ENTRY.as_uri(),'df':disk}
 lifecycle.append(state);dump('browser-lifecycle.json',lifecycle)
 p.goto(ENTRY.as_uri(),wait_until='load');p.get_by_role('button',name='書目管理',exact=True).wait_for();return c,p,state
def close(c,state):
 c.close();state['closed']=True;state['mainChromePIDGone']=not Path('/proc/'+str(state['pid'])).exists();assert state['mainChromePIDGone'];dump('browser-lifecycle.json',lifecycle)
try:
 with sync_playwright()as pw:
  profile=W/'profile-original';c,p,state=launch(pw,profile,'first-offline-file',True)
  try:
   p.screenshot(path=str(E/'first-offline-file-blank.jpg'));assert p.evaluate('navigator.onLine===false')
   import_native(p,ORIGINAL);ui=full_ui(p,'first-offline-file');checks.append({'phase':'first-offline-file','nativeExport':export(p,'offline-native-export'),'allSavedAndPendingUIEqual':ui['allActualFieldsEqual']})
  finally:close(c,state)
  c,p,state=launch(pw,profile,'whole-chrome-cold-offline-file',False)
  try:
   checks.append({'phase':'whole-chrome-cold-offline-file','nativeExport':export(p,'cold-native-export'),'allSavedAndPendingUIEqual':full_ui(p,'whole-chrome-cold-offline-file')['allActualFieldsEqual']})
  finally:close(c,state)
  c,p,state=launch(pw,W/'profile-fresh-import','fresh-offline-native-import',True)
  try:
   import_native(p,E/'cold-native-export.json');checks.append({'phase':'fresh-offline-native-import','nativeExport':export(p,'fresh-native-reexport'),'allSavedAndPendingUIEqual':full_ui(p,'fresh-offline-native-import')['allActualFieldsEqual']})
  finally:close(c,state)
 assert len({x['pid']for x in lifecycle})==3 and not events
 dump('verification.json',{'passed':True,'sourceVersion':'refinement16','originalFixture':str(ORIGINAL.relative_to(R)),'nativeOriginalBytes':ORIGINAL.stat().st_size,'checks':checks,'wholeBrowserProcesses':lifecycle,'pageErrors':events,'pendingBookCharacters':len(EXPECTED['bookDraft']['description']),'originalMediaOccurrences':len(all_media(ORIG))})
 print(json.dumps({'passed':True,'checks':len(checks),'nativeOriginalBytes':ORIGINAL.stat().st_size,'originalMediaOccurrences':len(all_media(ORIG)),'browserPIDs':[x['pid']for x in lifecycle]}))
except BaseException:
 dump('browser-events.json',events)
 (E/'failure.log').write_text(traceback.format_exc());raise
