from pathlib import Path
import json,subprocess,datetime,os,traceback
from playwright.sync_api import sync_playwright
R=Path('/home/nvidia/ping/productive-ui');E=R/'evidence/v08/release-checks/integration-181/bookshop14-portable';W=R/'.artifacts/release-integration-181/bookshop14-portable';ENTRY=W/'extracted/index.html'
ORIGINAL=R/'evidence/v08/ordinary-cold-172/bookshop-offline-all-drafts-頁邊資料-2026-12-07.json'
ORIG=json.loads(ORIGINAL.read_text());EXPECTED=ORIG['data'];CHROME='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'
profiles=[];events=[];checks=[]
def dump(name,data):(E/name).write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
def export(p,name):
 p.keyboard.press('Escape');p.get_by_role('button',name='書目管理',exact=True).click();p.locator('dialog[open] [data-action=data]').click()
 with p.expect_download()as ev:p.get_by_role('button',name='匯出全部資料',exact=True).click()
 out=E/(name+'.json');ev.value.save_as(str(out));actual=json.loads(out.read_text())
 result={'file':str(out.relative_to(R)),'bytes':out.stat().st_size,'allDataEqual':actual['data']==EXPECTED,'envelopeAppEqual':actual['app']==ORIG['app'],'versionEqual':actual['version']==ORIG['version'],'exportedAt':actual['exportedAt']}
 assert result['allDataEqual']and result['envelopeAppEqual']and result['versionEqual'],name
 raw=out.read_bytes().replace(json.dumps(actual['exportedAt']).encode(),json.dumps(ORIG['exportedAt']).encode(),1)
 result['allBytesEqualAfterOnlyExportTimeReplacement']=raw==ORIGINAL.read_bytes();assert result['allBytesEqualAfterOnlyExportTimeReplacement']
 p.keyboard.press('Escape');return result
def import_native(p,path):
 p.get_by_role('button',name='書目管理',exact=True).click();p.locator('dialog[open] [data-action=data]').click();p.locator('#backupFile').set_input_files(str(path));p.get_by_role('button',name='匯入並取代',exact=True).click();p.get_by_role('button',name='完成',exact=True).click()
def full_ui(p,label):
 p.get_by_role('button',name='逛書',exact=True).click()
 covers=p.locator('#bookGrid .cover-art svg').evaluate_all('(es)=>es.map(e=>e.outerHTML)')
 expected_covers=json.loads((R/'evidence/v08/ordinary-evolution-179/native/after-bookshop-covers.json').read_text());assert covers==expected_covers
 p.locator('.cart-button').click();cart=p.locator('#reservationForm').evaluate('(f)=>({fields:Object.fromEntries(new FormData(f)),items:[...f.querySelectorAll(".cart-row")].map(e=>({bookId:e.querySelector(".cart-title").dataset.id,qty:Number(e.querySelector("output").value)}))})')
 assert cart['fields']=={k:EXPECTED['draft'][k]for k in ['name','contact','pickupDate','notes']};assert cart['items']==EXPECTED['draft']['items']
 p.screenshot(path=str(E/(label+'-full-cart.png')),full_page=True);p.keyboard.press('Escape')
 p.get_by_role('button',name='取書台',exact=True).click();p.locator('.customer-button').click()
 record=EXPECTED['reservations'][0];savedNotes=p.locator('.full-notes').inner_text();assert savedNotes==record['notes']
 visible=p.locator('dialog[open]').inner_text();assert record['pickup']['address']in visible and record['pickup']['hours']in visible
 with p.expect_download()as ev:p.locator('[data-action=receipt-download]').click()
 receipt=E/(label+'-receipt.txt');ev.value.save_as(str(receipt));expected_receipt=R/'evidence/v08/ordinary-evolution-179/native/after-receipt-頁邊-YB-0001.txt';assert receipt.read_bytes()==expected_receipt.read_bytes()
 p.locator('[data-action=edit-record]').click();pendingRecord=p.locator('#recordEditForm').evaluate('(f)=>Object.fromEntries(new FormData(f))');assert pendingRecord==EXPECTED['recordDrafts'][record['id']]
 p.screenshot(path=str(E/(label+'-full-record-draft.png')),full_page=True);p.keyboard.press('Escape')
 p.get_by_role('button',name='書目管理',exact=True).click();p.get_by_role('button',name='編輯',exact=True).last.click()
 pendingBook=p.locator('#bookEditForm').evaluate('(f)=>Object.fromEntries(new FormData(f))');bd=EXPECTED['bookDraft'];expectedBook={k:str(bd[k])for k in ['title','author','category','price','description','note','cover']};expectedBook['availability']='available'if bd['available']else('paused'if bd['visible']else'hidden');assert pendingBook==expectedBook
 p.screenshot(path=str(E/(label+'-full-book-draft.png')),full_page=True)
 result={'phase':label,'cart':cart,'savedReservation':record,'savedNotesVisible':savedNotes,'pendingRecord':pendingRecord,'pendingBook':pendingBook,'bookSavedSeparately':next(x for x in EXPECTED['books']if x['id']==bd['editingId']),'completeCoverSVGs':covers,'receipt':str(receipt.relative_to(R)),'receiptBytes':receipt.stat().st_size,'completeReceiptBytesEqual':True,'allActualFieldsEqual':True}
 dump(label+'-complete-ui-values.json',result);p.keyboard.press('Escape');return result
def main_pid(profile):
 out=subprocess.check_output(['ps','-eo','pid=,args='],text=True)
 return [int(x.strip().split(None,1)[0])for x in out.splitlines()if len(x.strip().split(None,1))==2 and x.strip().split(None,1)[1].startswith(CHROME+' ')and str(profile)in x and '--type='not in x]
def launch(pw,profile,label):
 disk=subprocess.check_output(['df','-P','/'],text=True);assert int(disk.splitlines()[1].split()[4].strip('%'))<80
 c=pw.chromium.launch_persistent_context(str(profile),executable_path=CHROME,headless=True,viewport={'width':390,'height':844},accept_downloads=True,args=['--no-sandbox'])
 c.set_offline(True);urls=[p.url for p in c.pages];assert all(x=='about:blank'for x in urls)
 p=c.pages[0];p.set_default_timeout(12000);p.on('pageerror',lambda e:events.append({'phase':label,'type':'pageerror','message':str(e)}));p.on('console',lambda m:events.append({'phase':label,'type':m.type,'message':m.text}))
 pids=main_pid(profile);assert len(pids)==1;start={'phase':label,'profile':str(profile),'pid':pids[0],'startPages':urls,'offlineBeforeFirstNavigation':True,'firstNavigation':ENTRY.as_uri(),'df':disk};profiles.append(start);dump('browser-lifecycle.json',profiles)
 p.goto(ENTRY.as_uri(),wait_until='load');p.wait_for_timeout(100);return c,p,start
def close(c,start):
 c.close();alive=Path('/proc/'+str(start['pid'])).exists();start['closed']=True;start['mainChromePIDGone']=not alive;assert not alive;dump('browser-lifecycle.json',profiles)
with sync_playwright()as pw:
 profile=W/'profile-original';c,p,start=launch(pw,profile,'first-offline-file')
 try:
  p.screenshot(path=str(E/'first-offline-file-blank.png'));blank=p.evaluate('Object.keys(localStorage)');assert not blank
  import_native(p,ORIGINAL);checks.append({'phase':'first-offline-file','blankStorageKeys':blank,'nativeExport':export(p,'offline-native-export')});full_ui(p,'first-offline-file')
 finally:close(c,start)
 c,p,start=launch(pw,profile,'whole-chrome-cold-offline-file')
 try:
  ui=full_ui(p,'whole-chrome-cold-offline-file');checks.append({'phase':'whole-chrome-cold-offline-file','nativeExport':export(p,'cold-native-export'),'allSavedAndPendingUIEqual':ui['allActualFieldsEqual']})
 finally:close(c,start)
 fresh=W/'profile-fresh-import';c,p,start=launch(pw,fresh,'fresh-offline-native-import')
 try:
  blank=p.evaluate('Object.keys(localStorage)');assert not blank
  import_native(p,E/'cold-native-export.json');ui=full_ui(p,'fresh-offline-native-import');checks.append({'phase':'fresh-offline-native-import','blankStorageKeys':blank,'nativeExport':export(p,'fresh-native-reexport'),'allSavedAndPendingUIEqual':ui['allActualFieldsEqual']})
 finally:close(c,start)
assert len({x['pid']for x in profiles})==3
dump('browser-events.json',events);assert not [x for x in events if x['type']=='pageerror']
result={'passed':True,'originalFixture':str(ORIGINAL.relative_to(R)),'sourceVersion':'refinement14','zip':'docs/studies/plain-brief-bookshop/packages/bookshop-refinement-14-offline.zip','nativeOriginalBytes':ORIGINAL.stat().st_size,'checks':checks,'wholeBrowserProcesses':profiles,'pendingRecordCharacters':len(EXPECTED['recordDrafts']['r-1']['notes']),'pendingBookCharacters':len(EXPECTED['bookDraft']['description']),'savedBookCharacters':len(next(x for x in EXPECTED['books']if x['id']=='book-1')['description']),'evidenceComplete':True,'profileCleanup':'After integration181 evidence freeze.'}
dump('verification.json',result)
print(json.dumps({'passed':True,'checks':len(checks),'nativeOriginalBytes':ORIGINAL.stat().st_size,'browserPIDs':[x['pid']for x in profiles],'completeDataAndBytesEqual':all(x['nativeExport']['allBytesEqualAfterOnlyExportTimeReplacement']for x in checks)}))
