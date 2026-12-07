"""Verify retained full native122 fixtures on integrated canonical routes and a cold offline browser."""
import common132 as C
from datetime import datetime,timezone
from tempfile import TemporaryDirectory
from email import policy
from email.parser import BytesParser
C.OUT=C.OUT/('replay-'+datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%SZ'));C.OUT.mkdir()
from common132 import *
original={n:json.loads((OLD/f).read_text()) for n,f in FILES.items()}
results={}
def fresh_ui(p,n,data):
 if n=='stillwork':
  assert p.locator('.original-message').inner_text()==data['workspace']['tickets'][0]['body']
  navigate_sw(p,'Documents');note=next(x for x in data['workspace']['notes'] if x['id']==data['workspace']['selectedNote'])
  assert p.locator('#note-title').input_value()==note['title']
  assert p.locator('#note-body').input_value()==note['body']
 elif n=='bookshop':
  r=next(r for r in data['data']['reservations'] if r['id']=='r-1')
  p.get_by_role('button',name='取書台',exact=True).click()
  p.get_by_role('button',name=f"查看 {r['code']} {r['name']} 的預留",exact=True).click()
  assert r['pickup']['address'] in p.locator('body').inner_text()
  assert r['pickup']['hours'] in p.locator('body').inner_text()
  p.get_by_role('button',name='修改取書資料',exact=True).click()
  for field,key in [('editName','name'),('editContact','contact'),('editDate','pickupDate'),('editNotes','notes')]:
   assert p.locator('#'+field).input_value()==r[key]
 else:
  for key in ['service','people','month','date','timing','location','purpose','notes','name','contact']:
   assert p.locator('#'+key).input_value()==data[key]
def deliver(p,n,label):
 if n=='stillwork':
  goto(p,n)
  navigate_sw(p,'Conversations');p.locator('[data-ticket=\"1\"]').click()
  path=download(p,p.get_by_role('button',name='Download reply 1',exact=True),label+'-reply.txt')
  assert path.read_bytes()==(OLD/'stillwork-B-post-edit-reply.txt').read_bytes()
 elif n=='bookshop':
  goto(p,n);p.get_by_role('button',name='取書台',exact=True).click()
  r=next(r for r in original[n]['data']['reservations'] if r['id']=='r-1')
  p.get_by_role('button',name=f"查看 {r['code']} {r['name']} 的預留",exact=True).click()
  path=download(p,p.get_by_role('button',name='下載預留單',exact=True),label+'-receipt.txt')
  assert path.read_bytes()==(OLD/'bookshop-B-post-edit-receipt.txt').read_bytes()
 else:
  goto(p,n);body=p.locator('#inquiry-text').input_value()
  assert body==(OLD/'photography-B-post-edit-inquiry.txt').read_text()
  p.locator('#open-handoff').click()
  assert p.locator('#recipient').inner_text()==original[n]['studio']['email']
  assert p.locator('#recipient').evaluate('(e)=>e.tagName')=='SPAN'
  path=download(p,p.locator('#download-email'),label+'-draft.eml')
  mail=BytesParser(policy=policy.default).parsebytes(path.read_bytes())
  assert str(mail['To'])==original[n]['studio']['email']
  assert str(mail['Subject'])=='拍攝詢問｜'+original[n]['purpose']
  assert mail.get_body(preferencelist=('plain',)).get_content()==body
  attachment=json.loads(next(mail.iter_attachments()).get_content().decode('utf-8'))
  assert attachment==p.evaluate('(k)=>JSON.parse(localStorage.getItem(k))',KEYS[n])
  assert semantic(n,attachment)==semantic(n,original[n])
  write(label+'-email-content',{'recipient':str(mail['To']),'body':body,'attachment':attachment,'completeOriginalPayloadEqual':True,'metadataDifference':'None; the complete authored record including both timestamps is preserved.'})
  p.locator('#close-handoff').click()
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=CHROME,headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 try:
  for n in URLS:
   c=browser.new_context(viewport={'width':1440,'height':960},accept_downloads=True)
   p=c.new_page();p.set_default_timeout(12000)
   try:
    goto(p,n);import_native(p,n,OLD/FILES[n])
    exported=export_native(p,n,n+'-canonical.json')
    compare_complete(n,exported,original[n],n+'-canonical')
    assert semantic(n,exported)==semantic(n,original[n])
    p.goto('about:blank');goto(p,n);fresh_ui(p,n,original[n]);snap(p,n+'-canonical-native')
    deliver(p,n,n+'-canonical')
    results[n]={'canonicalFullNativePayloadEqual':True,'fullVisibleFieldsEqual':True,'nativeDeliveryCompleteEqual':True}
   finally:c.close()
 finally:browser.close()
 with TemporaryDirectory(prefix='native132-',dir=ART) as profile:
  def launch():
   return pw.chromium.launch_persistent_context(profile,executable_path=CHROME,headless=True,viewport={'width':1440,'height':960},accept_downloads=True,args=['--no-sandbox','--disable-dev-shm-usage'])
  c=launch();p=c.pages[0];p.set_default_timeout(12000)
  try:
   for n in URLS:
    goto(p,n);p.evaluate('async()=>{await navigator.serviceWorker.ready}')
    p.wait_for_function('navigator.serviceWorker.controller!==null')
    import_native(p,n,OUT/(n+'-canonical.json'))
    actual=export_native(p,n,n+'-fresh.json')
    compare_complete(n,actual,original[n],n+'-fresh')
    assert semantic(n,actual)==semantic(n,original[n])
    results[n]['freshProfileNativeImportCompleteEqual']=True
   p.goto('about:blank');observer=c.new_page();goto(observer,'bookshop')
   stored={n:observer.evaluate('(k)=>JSON.parse(localStorage.getItem(k))',KEYS[n]) for n in URLS}
   observer.close();write('before-full-browser-close',stored)
  finally:c.close()
  c=launch();c.set_offline(True);p=c.pages[0];p.set_default_timeout(12000)
  assert p.url=='about:blank' and not p.evaluate('navigator.onLine')
  write('offline-before-first-navigation',{'url':p.url,'online':p.evaluate('navigator.onLine'),'wholePreviousBrowserClosed':True})
  try:
   for n in URLS:
    p.goto('about:blank');response=p.goto(URLS[n]+('#inquiry' if n=='photography' else ''),wait_until='networkidle')
    actual=p.evaluate('(k)=>JSON.parse(localStorage.getItem(k))',KEYS[n])
    assert actual==stored[n]
    assert response.from_service_worker
    exported=export_native(p,n,n+'-cold.json')
    compare_complete(n,exported,original[n],n+'-cold')
    assert semantic(n,exported)==semantic(n,original[n])
    p.goto('about:blank');goto(p,n);fresh_ui(p,n,original[n]);snap(p,n+'-cold-offline')
    deliver(p,n,n+'-cold')
    results[n].update({'wholeBrowserClosed':True,'offlineBeforeFirstNavigation':True,'documentFromServiceWorker':True,'completeSavedStorageEqual':True,'coldNativeExportCompleteEqual':True,'coldVisibleValuesEqual':True,'coldNativeDeliveryCompleteEqual':True})
   p.goto(URLS['photography']+'credits.html',wait_until='networkidle')
   path=download(p,p.get_by_role('link',name='完整素材清單 JSON ↓',exact=True),'cold-credits.json')
   assert json.loads(path.read_text())==json.loads((ROOT/'docs/studies/plain-brief-photography/assets/ATTRIBUTION.json').read_text())
   results['photography']['coldCreditsNativeDownloadCompleteEqual']=True
  finally:c.close()
write('RESULT',{'at':datetime.now(timezone.utc).isoformat(),'passed':True,'results':results,'profilesRemoved':True,'originalFixtures':'evidence/v08/ordinary-evolution-122','fullRawComparison':{'stillwork':'Every field compared; only exportedAt may differ, with exact raw values recorded.','bookshop':'Every field compared; only exportedAt may differ, with exact raw values recorded.','photography':'Every field including updatedAt and savedAt remains equal.'}})
print('CANONICAL132_NATIVE_PASS '+str(OUT),flush=True)
