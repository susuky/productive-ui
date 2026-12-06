"""Replay actual canonical Stillwork43/MANRI9 and bookshop6 through native controls. No product source is modified."""
import common101 as C
from datetime import datetime,timezone
from pathlib import Path
from tempfile import TemporaryDirectory
from email import policy
from email.parser import BytesParser
run=datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%SZ')
C.OUT=C.OUT/('replay-'+run);C.OUT.mkdir()
from common101 import *
def assert_fields(p,n,data):
 if n=='stillwork':
  d=data['workspace'];assert p.locator('.original-message').inner_text()==d['tickets'][0]['body']
  navigate_sw(p,'Documents');note=next(x for x in d['notes'] if x['id']==d['selectedNote'])
  assert p.locator('#note-title').input_value()==note['title'];assert p.locator('#note-body').input_value()==note['body']
 elif n=='bookshop':
  p.get_by_role('button',name='已預留',exact=True).click();p.get_by_role('button',name='查看 YB-0001 林若晴 / Rowan Lin 的預留',exact=True).click();p.get_by_role('button',name='修改取書資料',exact=True).click();r=data['data']['reservations'][0]
  for id,k in [('editName','name'),('editContact','contact'),('editDate','pickupDate'),('editNotes','notes')]:assert p.locator('#'+id).input_value()==r[k]
 else:
  for k in ['service','people','month','date','timing','location','purpose','notes','name','contact']:assert p.locator('#'+k).input_value()==data[k]
final={};results={}
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=CHROME,headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 try:
  for n in URLS:
   c=browser.new_context(viewport={'width':1440,'height':960},accept_downloads=True);p=c.new_page();p.set_default_timeout(10000)
   try:
    goto(p,n);import_native(p,n,OLD/FILES[n]);baseline=export_native(p,n,n+'-baseline.json');original=json.loads((OLD/FILES[n]).read_text());assert semantic(n,baseline)==semantic(n,original)
    p.goto('about:blank');goto(p,n)
    if n=='stillwork':
     p.get_by_label('Conversation actions',exact=True).click();p.get_by_role('button',name='Edit conversation',exact=True).click()
     middle_edit(p,p.locator('#conversation-form [name="body"]'),'Production notes:','【印刷前保留完整校對時段。】','stillwork-message-native-edit')
     p.get_by_role('button',name='Save conversation',exact=True).click()
     download(p,p.get_by_role('button',name='Download reply 1',exact=True),'stillwork-reply.txt')
     t=original['workspace']['tickets'][0];expected='To: '+t['name']+' <'+t['email']+'>\nSubject: '+t['subject']+'\nConversation: #'+str(t['id'])+'\n\n'+t['replies'][0];assert (OUT/'stillwork-reply.txt').read_text()==expected
     p.get_by_label('Conversation actions',exact=True).click();p.get_by_role('button',name='New document',exact=True).click();d=json.loads((OLD/'stillwork-document-expected.json').read_text())
     p.locator('#note-title').fill(d['title']+' / Print handoff');p.locator('#note-body').fill(d['body']);middle_edit(p,p.locator('#note-body'),'Élan','【印刷交接：完整雙語稿。】','stillwork-document-native-edit');p.locator('#save-note').click()
     snap(p,'stillwork-saved-document');final[n]=export_native(p,n,n+'-native.json')
     assert all(x in final[n]['workspace']['notes'] for x in original['workspace']['notes'])
     assert final[n]['workspace']['notes'][-1]['conversationId']==t['id'] or any(x.get('conversationId')==t['id'] for x in final[n]['workspace']['notes'] if x['id']!=original['workspace']['notes'][0]['id'])
    elif n=='bookshop':
     p.get_by_role('button',name='已預留',exact=True).click();p.get_by_role('button',name='查看 YB-0001 林若晴 / Rowan Lin 的預留',exact=True).click();p.get_by_role('button',name='修改取書資料',exact=True).click();old=original['data']['reservations'][0]
     changed=middle_edit(p,p.locator('#editNotes'),'包裝需求：','【核對完整書名後一起包裝。】','bookshop-native-edit');p.get_by_role('button',name='儲存修改',exact=True).click()
     download(p,p.get_by_role('button',name='下載預留單',exact=True),'bookshop-receipt.txt');expected=(OLD/'bookshop-native-receipt.txt').read_text().replace(old['notes'],changed);assert (OUT/'bookshop-receipt.txt').read_text()==expected
     snap(p,'bookshop-saved-reservation');p.get_by_role('button',name='關閉',exact=True).click();final[n]=export_native(p,n,n+'-native.json');assert final[n]['data']['books']==original['data']['books']
    else:
     middle_edit(p,p.locator('#notes'),'時間安排：','【保留長輩進出與休息時間。】','photography-native-edit');p.get_by_role('button',name='儲存草稿',exact=True).click();final[n]=export_native(p,n,n+'-native.json');assert final[n]['references']==original['references']
     body=p.locator('#inquiry-text').input_value();p.locator('#open-handoff').click();p.locator('#recipient').fill('studio@example.com');download(p,p.locator('#download-email'),'photography-draft.eml')
     mail=BytesParser(policy=policy.default).parsebytes((OUT/'photography-draft.eml').read_bytes());assert str(mail['To'])=='studio@example.com';assert str(mail['Subject'])=='拍攝詢問｜'+final[n]['purpose'];assert mail.get_body(preferencelist=('plain',)).get_content()==body;attachment=json.loads(next(mail.iter_attachments()).get_content().decode('utf-8'));assert attachment==p.evaluate('(k)=>JSON.parse(localStorage.getItem(k))',KEYS[n]);assert semantic(n,attachment)==semantic(n,final[n])
     snap(p,'photography-handoff');p.locator('#close-handoff').click();final[n]=export_native(p,n,n+'-native.json');assert final[n]==p.evaluate('(k)=>JSON.parse(localStorage.getItem(k))',KEYS[n]);assert semantic(n,final[n])==semantic(n,attachment);write('photography-native-delivery-snapshots',{'email_attachment':attachment,'native_export':final[n],'equal_payload':True,'metadata_note':'Each native export explicitly saves; savedAt and updatedAt record that operation. Each artifact equals the complete saved state immediately after its action.'})
    results[n]={'baseline_all_original_data_equal':True,'native_middle_undo_redo_save':True,'actual_complete_download':True}
   finally:c.close()
 finally:browser.close()
 with TemporaryDirectory(prefix='replay-profile-',dir=ART) as profile:
  c=pw.chromium.launch_persistent_context(profile,executable_path=CHROME,headless=True,viewport={'width':1440,'height':960},accept_downloads=True,args=['--no-sandbox','--disable-dev-shm-usage']);p=c.pages[0];p.set_default_timeout(10000)
  try:
   for n in URLS:
    p.goto('about:blank');goto(p,n);p.evaluate('async()=>{await navigator.serviceWorker.ready}');p.wait_for_function('navigator.serviceWorker.controller!==null')
    import_native(p,n,OUT/(n+'-native.json'));data=export_native(p,n,n+'-fresh.json');assert semantic(n,data)==semantic(n,final[n]);results[n]['fresh_native_all_fields_ids_relations_order_equal']=True
   # Leave every authored page first, then observe its saved state from an independent same-origin page.
   p.goto('about:blank');observer=c.new_page();goto(observer,'bookshop');stored={n:observer.evaluate('(k)=>JSON.parse(localStorage.getItem(k))',KEYS[n]) for n in URLS};observer.close();write('before-full-browser-close',stored)
  finally:c.close()
  c=pw.chromium.launch_persistent_context(profile,executable_path=CHROME,headless=True,viewport={'width':1440,'height':960},accept_downloads=True,args=['--no-sandbox','--disable-dev-shm-usage']);c.set_offline(True);p=c.pages[0];p.set_default_timeout(10000);assert p.url=='about:blank'
  try:
   for n in URLS:
    p.goto('about:blank');goto(p,n);actual=p.evaluate('(k)=>JSON.parse(localStorage.getItem(k))',KEYS[n]);assert actual==stored[n]
    data=export_native(p,n,n+'-cold.json');assert semantic(n,data)==semantic(n,final[n])
    p.goto('about:blank');goto(p,n);assert_fields(p,n,final[n]);snap(p,n+'-cold-offline')
    results[n].update({'whole_browser_closed':True,'offline_before_first_navigation':True,'full_saved_storage_equal':True,'cold_export_all_fields_ids_relations_order_equal':True,'cold_visible_ui_values_equal':True})
    if n=='photography':
     p.goto('about:blank');p.goto(URLS[n],wait_until='networkidle')
     for e in p.locator('#home-view img').element_handles():
      if e.is_visible():e.scroll_into_view_if_needed();p.wait_for_timeout(70)
     imgs=p.locator('#home-view img').evaluate_all('(es)=>es.filter(e=>e.checkVisibility()).map(e=>({src:e.getAttribute("src"),loaded:e.complete&&e.naturalWidth>0}))');assert all(x['loaded'] for x in imgs);write('cold-images',imgs)
  finally:c.close()
write('RESULT',{'passed':True,'results':results,'profile_removed':True,'evidence':str(OUT)})
print('REPLAY_PASS '+str(OUT),flush=True)
