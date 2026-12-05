from pathlib import Path
import json,mimetypes
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright,expect
ROOT=Path('/home/nvidia/ping/training-atlas')
OUT=Path(__file__).parent;PRIVATE=ROOT/'.artifacts/v08/iteration-14';BUILD=PRIVATE/'after-dist'
setup=json.loads((PRIVATE/'after-fixture/setup.json').read_text())
result={'checks':[],'errors':[]}
def keep(): (OUT/'affected-replay.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
def shot(p,name): p.screenshot(path=str(OUT/'after'/('replay-'+name+'.png')))
def rows(p):
 return p.evaluate("""async id=>{
 const name=(await indexedDB.databases()).find(x=>x.name.startsWith('atlas-v1-')).name;
 return await new Promise(resolve=>{const open=indexedDB.open(name);open.onsuccess=()=>{const db=open.result;const q=db.transaction('records').objectStore('records').getAll();q.onsuccess=()=>{resolve(q.result.filter(r=>r.kind==='sets'&&r.data.sessionId===id).map(r=>({id:r.id,blockId:r.data.blockId,position:r.data.position,status:r.data.status,weight:r.data.weight,reps:r.data.reps})));db.close()}}});
 }""",setup['activeId'])
def counts(values): return {'completed':len([r for r in values if r['status']=='completed']),'planned':len([r for r in values if r['status']=='planned'])}
with sync_playwright() as pw:
 browser=pw.chromium.launch(channel='chrome',headless=True)
 try:
  ctx=browser.new_context(viewport={'width':390,'height':640},storage_state=str(PRIVATE/'after-post-save-state.json'),locale='zh-TW',timezone_id='Asia/Taipei',service_workers='block')
  def serve(route):
   u=urlparse(route.request.url)
   if u.netloc==urlparse(setup['baseUrl']).netloc and not u.path.startswith('/v1'):
    f=BUILD/('index.html' if u.path=='/' else u.path.lstrip('/'))
    if f.is_file():route.fulfill(path=str(f),content_type=mimetypes.guess_type(str(f))[0] or 'application/octet-stream');return
   route.continue_()
  ctx.route('**/*',serve)
  p=ctx.new_page();p.clock.set_fixed_time(setup['at']);p.set_default_timeout(15000);p.on('pageerror',lambda e:result['errors'].append(str(e)))
  p.goto(setup['baseUrl']+'/#/train?session='+setup['activeId'])
  expect(p.get_by_label('第 1 組總重量 kg',exact=True).first).to_be_visible()
  original=rows(p);assert counts(original)=={'completed':4,'planned':8}
  p.get_by_label('第 1 組總重量 kg',exact=True).nth(0).fill('70')
  p.get_by_label('第 1 組總重量 kg',exact=True).nth(1).fill('47.5')
  p.evaluate("""id=>{window.__atlas14OriginalPut=IDBObjectStore.prototype.put;window.__atlas14Failures=0;IDBObjectStore.prototype.put=function(value,...rest){if(this.name==='records'&&value.kind==='sets'&&value.data.sessionId===id){window.__atlas14Failures++;throw new DOMException('Storage write failed in synthetic replay','UnknownError')}return window.__atlas14OriginalPut.call(this,value,...rest)}}""",setup['activeId'])
  p.get_by_role('button',name='儲存訓練',exact=True).click()
  expect(p.get_by_role('alert').filter(has_text='Storage write failed')).to_be_visible()
  failed=rows(p);assert failed==original
  assert p.get_by_label('第 1 組總重量 kg',exact=True).nth(0).input_value()=='70'
  assert p.get_by_label('第 1 組總重量 kg',exact=True).nth(1).input_value()=='47.5'
  shot(p,'failed-write-390')
  failures=p.evaluate('window.__atlas14Failures')
  p.reload();expect(p.get_by_label('第 1 組總重量 kg',exact=True).first).to_be_visible()
  assert p.get_by_label('第 1 組總重量 kg',exact=True).nth(0).input_value()=='70'
  assert p.get_by_label('第 1 組總重量 kg',exact=True).nth(1).input_value()=='47.5'
  assert counts(rows(p))=={'completed':4,'planned':8}
  p.get_by_role('button',name='儲存訓練',exact=True).click()
  p.wait_for_url('**/train?view=history')
  p.reload();expect(p.get_by_text('上肢力量 · A',exact=True).first).to_be_visible()
  p.get_by_text('上肢力量 · A',exact=True).first.click()
  expect(p.get_by_label('第 1 組總重量 kg',exact=True).first).to_be_visible()
  retried=rows(p);assert counts(retried)=={'completed':4,'planned':8}
  actual=next(r for r in retried if r['id']==next(r['id'] for r in original if r['status']=='completed' and r['position']==0))
  assert actual['weight']==70
  assert p.get_by_label('第 1 組總重量 kg',exact=True).nth(1).input_value()=='47.5'
  shot(p,'retry-reloaded-390')
  result['checks'].append({'name':'actual IndexedDB write failure, reload, retry and completed edit','failedWrites':failures,'unchangedOnFailure':failed==original,'countsAfterRetry':counts(retried),'firstCompletedWeight':actual['weight'],'plannedDraftWeight':p.get_by_label('第 1 組總重量 kg',exact=True).nth(1).input_value(),'passed':True})
  p.set_viewport_size({'width':320,'height':568})
  p.goto(setup['baseUrl']+'/#/body/recovery?date='+setup['date']+'&days=28')
  expect(p.locator('.daily-trend-plot')).to_be_visible()
  expect(p.locator('.trend-period-key')).to_contain_text('7日平均')
  p.get_by_role('button',name='自訂',exact=True).click()
  p.get_by_label('開始',exact=True).fill('2026-11-14');p.get_by_label('結束',exact=True).fill('2026-11-27')
  p.get_by_role('button',name='套用',exact=True).click()
  p.locator('.daily-detail-history summary').click()
  p.get_by_role('button',name='2026-11-20',exact=True).click()
  expect(p.locator('.daily-detail-reading time')).to_have_attribute('dateTime','2026-11-20')
  selected=p.url
  p.locator('.daily-recovery-context a').last.click()
  expect(p.locator('.health-heading')).to_contain_text('睡眠')
  p.get_by_role('link',name='返回',exact=True).click()
  expect(p.locator('.daily-detail-reading time')).to_have_attribute('dateTime','2026-11-20')
  assert p.url==selected
  p.reload();expect(p.locator('.daily-detail-reading time')).to_have_attribute('dateTime','2026-11-20')
  assert p.url==selected
  p.evaluate('scrollTo(0,0)');shot(p,'range-source-return-320')
  result['checks'].append({'name':'custom range, history selected date, source sleep and return, reload','url':p.url,'passed':True})
  p.locator('.health-more summary').click()
  p.locator('.health-device-menu').click()
  expect(p.get_by_role('dialog')).to_be_visible()
  expect(p.get_by_role('dialog')).to_contain_text('裝置與同步')
  shot(p,'device-menu-320')
  result['checks'].append({'name':'320px device action from existing health menu','passed':True})
  p.get_by_role('button',name='關閉',exact=True).click()
  assert not p.evaluate('document.documentElement.scrollWidth>innerWidth')
  keep();ctx.close()
 finally: keep();browser.close()
assert not result['errors'],result['errors']
print(json.dumps(result,ensure_ascii=False))
