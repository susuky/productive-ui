import json,base64,socket
from datetime import datetime,timezone
url='http://127.0.0.1:24440/studies/frame-studio/'
offline_result={'started_at':datetime.now(timezone.utc).isoformat(),'checks':[]}
def offline_check(name,**data):
 offline_result['checks'].append({'name':name,'passed':True,**data});(E/'offline-transfer-results.json').write_text(json.dumps(offline_result,ensure_ascii=False,indent=2));print('PASS',name,flush=True)
def profile_context(name,viewport):
 return pw.chromium.launch_persistent_context(str(W/name),executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disk-cache-dir='+str(W/(name+'-offline-cache'))],viewport=viewport,accept_downloads=True)
# Stop only the task-owned preview/watch resources, retaining installed application caches.
if watcher.poll() is None: watcher.terminate();watcher.wait(timeout=10)
if not audit_log.closed:audit_log.close()
browser.new_cdp_session(page).send('Network.clearBrowserCache');browser.close()
server.shutdown();server.server_close();comparison_server.shutdown();comparison_server.server_close()
ports={}
for port in [24440,24441]:
 probe=socket.socket();probe.settimeout(1);ports[str(port)]=probe.connect_ex(('127.0.0.1',port));probe.close()
assert all(value!=0 for value in ports.values())
offline_check('servers-stopped-and-browser-terminated',port_connect_results=ports,watcher_exit=watcher.poll())
# Same profile, browser process newly launched, offline before first navigation.
browser=profile_context('private-profile',{'width':390,'height':844});browser.set_offline(True);page=browser.pages[0];offline_errors=[];page.on('pageerror',lambda e:offline_errors.append(str(e)))
page.goto(url+'#job='+job_id,wait_until='load',timeout=20000);page.wait_for_selector('#title');assert not page.evaluate('navigator.onLine')
assert page.locator('#title').input_value()==original['title'];assert page.locator('#width').input_value()=='45.5';assert page.locator('#height').input_value()=='61.2';assert page.locator('#total').inner_text()=='1,664'
page.wait_for_function('document.querySelector("#photo-preview img").naturalWidth===1600')
source_archive=json.loads((E/'final-native-workspace.json').read_text());before_record=next(r for r in source_archive['records'] if r['id']==job_id)
assert page.locator('#notes').input_value()==before_record['notes']
offline_check('cold-offline-reopen-keeps-authored-work',title=page.locator('#title').input_value(),total=1664,photo_width=1600,notes_equal=True,service_worker_controlled=page.evaluate('!!navigator.serviceWorker.controller'))
offline_notes=before_record['notes']+'\n離線店內紀錄：客人同意鋁框與低反光玻璃，保留原作簽名。'
page.locator('#notes').fill(offline_notes);page.locator('#save-job').click();wait_saved();page.reload(wait_until='load');page.wait_for_selector('#notes');assert page.locator('#notes').input_value()==offline_notes
with page.expect_download() as ev:page.locator('#quote-download').click()
ev.value.save_as(str(E/'offline-customer-quote.html'));assert '離線店內紀錄' in (E/'offline-customer-quote.html').read_text();assert '0.27846 m² × 1600' in (E/'offline-customer-quote.html').read_text()
page.locator('#photo-preview').click()
with page.expect_download() as ev:page.locator('#photo-download').click()
ev.value.save_as(str(E/'offline-original-download.png'));assert (E/'offline-original-download.png').read_bytes()==(E/'original-garden-corrected.png').read_bytes();page.locator('[data-close="photo-dialog"]').click();page.evaluate('window.scrollTo(0,0)');page.screenshot(path=str(E/'offline-phone-reopened.jpg'),quality=90,animations='disabled')
transferred_archive=export_native('offline-native-workspace.json');assert len(transferred_archive['records'])==7 and len(transferred_archive['drafts'])==1
assert transferred_archive['drafts']==source_archive['drafts']
offline_check('edit-save-reload-and-download-while-offline',records=7,drafts=1,quote_contains_new_note=True,original_media_bytes_equal=True,page_errors=offline_errors)
assert not offline_errors
browser.close()
# Independent previously empty profile, no restored data or local drafts. It is offline on launch.
browser=profile_context('transfer-profile',{'width':1440,'height':1000});browser.set_offline(True);page=browser.pages[0];transfer_errors=[];page.on('pageerror',lambda e:transfer_errors.append(str(e)))
page.goto(url,wait_until='load',timeout=20000);page.wait_for_selector('#new-job');assert not page.evaluate('navigator.onLine');assert page.locator('#records .record').count()==0;page.screenshot(path=str(E/'transfer-empty-offline.jpg'),quality=88,animations='disabled')
page.locator('#data-open').click();page.locator('#import-file').set_input_files(str(E/'offline-native-workspace.json'));page.locator('#confirm-action').click();page.wait_for_function("document.querySelector('#list-notice').textContent.includes('已匯入 7 件案件與 1 份草稿')")
readback=export_native('transfer-readback-before-edit.json')
sort_records=lambda rows:sorted(rows,key=lambda r:r['id'])
assert sort_records(readback['records'])==sort_records(transferred_archive['records']);assert sort_records(readback['drafts'])==sort_records(transferred_archive['drafts']);assert readback['settings']['shopName']==transferred_archive['settings']['shopName']
media=[]
for imported in readback['records']+readback['drafts']:
 if imported.get('photo'):
  original_row=next(r for r in transferred_archive['records']+transferred_archive['drafts'] if r['id']==imported['id'])
  restored_bytes=base64.b64decode(imported['photo']['data'].partition(',')[2]);source_bytes=base64.b64decode(original_row['photo']['data'].partition(',')[2]);assert restored_bytes==source_bytes;media.append({'id':imported['id'],'name':imported['photo']['name'],'bytes':len(restored_bytes),'equal':True})
offline_check('native-transfer-restores-complete-records-and-media',records_equal=True,drafts_equal=True,shop_name_equal=True,media=media)
draft_id=(E/'unfinished-job-id.txt').read_text().strip();page.locator('[data-id="'+draft_id+'"]').click();pending_record=next(r for r in transferred_archive['drafts'] if r['id']==draft_id);assert page.locator('#notes').input_value()==pending_record['notes'];restored_notes=pending_record['notes']+'\n離線復原後補記：客人確認原稿方向，安排下週裝裱。';page.locator('#notes').fill(restored_notes);page.locator('#save-job').click();wait_saved();page.reload(wait_until='load');page.wait_for_selector('#notes');assert page.locator('#notes').input_value()==restored_notes;assert page.locator('#title').input_value()==pending_record['title'];page.wait_for_function('document.querySelector("#photo-preview img").naturalWidth===900');page.screenshot(path=str(E/'transfer-edited-offline.jpg'),quality=90,animations='disabled');after_transfer=export_native('transfer-edited-workspace.json');assert len(after_transfer['records'])==8 and len(after_transfer['drafts'])==0
committed=next(r for r in after_transfer['records'] if r['id']==draft_id);assert committed['notes']==restored_notes and committed['photo']==pending_record['photo'];assert not transfer_errors
offline_check('restored-unfinished-intake-completed-offline',records=8,drafts=0,notes_exact=True,original_photo_unchanged=True,page_errors=transfer_errors)
browser.close();offline_result['completed_at']=datetime.now(timezone.utc).isoformat();(E/'offline-transfer-results.json').write_text(json.dumps(offline_result,ensure_ascii=False,indent=2));print('OFFLINE_TRANSFER_COMPLETE',flush=True)
