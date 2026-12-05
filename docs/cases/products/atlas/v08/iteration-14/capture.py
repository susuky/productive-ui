from pathlib import Path
import json,sys,mimetypes
from urllib.parse import urlparse,quote
from playwright.sync_api import sync_playwright,expect
ROOT=Path('/home/nvidia/ping/training-atlas')
OUT=Path(__file__).parent
phase=sys.argv[1];build=Path(sys.argv[2]);PRIVATE=ROOT/'.artifacts/v08/iteration-14'
setup=json.loads((PRIVATE/(phase+'-fixture')/'setup.json').read_text())
folder=OUT/phase;folder.mkdir(exist_ok=True)
result={'phase':phase,'recovery':[],'training':{},'errors':[]}
def checkpoint(): (OUT/(phase+'-observations.json')).write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
def shot(page,name):
 page.evaluate('document.fonts.ready');page.wait_for_timeout(200);page.screenshot(path=str(folder/(name+'.png')))
def records(page):
 return page.evaluate("""async sessionId=>{
  const name=(await indexedDB.databases()).find(x=>x.name.startsWith('atlas-v1-')).name;
  return await new Promise((resolve,reject)=>{const open=indexedDB.open(name);open.onsuccess=()=>{
   const db=open.result,tx=db.transaction('records'),req=tx.objectStore('records').getAll();
   req.onsuccess=()=>{resolve(req.result.filter(r=>r.id===sessionId||r.data?.sessionId===sessionId).map(r=>({kind:r.kind,id:r.id,data:r.data})));db.close()};
   req.onerror=()=>reject(req.error);
  }});
 }""",setup['activeId'])
with sync_playwright() as p:
 browser=p.chromium.launch(channel='chrome',headless=True)
 try:
  context=browser.new_context(viewport={'width':1440,'height':900},storage_state=setup['state'],locale='zh-TW',timezone_id='Asia/Taipei',service_workers='block')
  def serve(route):
   u=urlparse(route.request.url)
   if u.netloc==urlparse(setup['baseUrl']).netloc and not u.path.startswith('/v1'):
    file=build/('index.html' if u.path=='/' else u.path.lstrip('/'))
    if file.is_file():route.fulfill(path=str(file),content_type=mimetypes.guess_type(str(file))[0] or 'application/octet-stream');return
   route.continue_()
  context.route('**/*',serve)
  page=context.new_page();page.set_default_timeout(12000);page.clock.set_fixed_time(setup['at']);page.on('pageerror',lambda e:result['errors'].append(str(e)))
  page.goto(setup['baseUrl']+'/#/overview')
  expect(page.locator('[data-overview-metric=sleep] strong')).not_to_have_text('—',timeout=45000)
  expect(page.locator('.sync-indicator')).to_contain_text('紀錄已同步',timeout=45000)
  for w,h in [(1440,900),(390,640),(320,568)]:
   page.set_viewport_size({'width':w,'height':h})
   for days in [28,7]:
    page.goto(setup['baseUrl']+'/#/body/recovery?date='+setup['date']+'&days='+str(days))
    expect(page.locator('.daily-trend-plot')).to_be_visible()
    page.evaluate('scrollTo(0,0)');shot(page,'recovery-'+str(days)+'-'+str(w))
    result['recovery'].append({'viewport':[w,h],'days':days,'heading':page.locator('.health-heading').bounding_box(),'plot':page.locator('.daily-trend-plot').bounding_box(),'summary':page.locator('.daily-detail-summary').bounding_box(),'legend':page.locator('.trend-period-key').all_text_contents(),'overflow':page.evaluate('document.documentElement.scrollWidth>innerWidth')})
  page.set_viewport_size({'width':390,'height':640})
  page.goto(setup['baseUrl']+'/#/train?session='+setup['activeId'])
  expect(page.get_by_role('button',name='記錄第 3 組',exact=True).first).to_be_visible()
  for i,reps,rpe in [(3,'7','8'),(4,'6','8.5')]:
   page.get_by_label('第 '+str(i)+' 組總重量 kg',exact=True).first.fill('67.5')
   page.get_by_label('第 '+str(i)+' 組次數',exact=True).first.fill(reps)
   page.get_by_label('第 '+str(i)+' 組 RPE',exact=True).first.select_option(rpe)
   page.get_by_role('button',name='記錄第 '+str(i)+' 組',exact=True).first.click()
   expect(page.get_by_text(str(i)+' / 4 已記錄',exact=True)).to_be_visible()
  page.evaluate('scrollTo(0,0)');shot(page,'training-four-recorded-390')
  result['training']['beforeSave']=records(page)
  page.get_by_role('button',name='儲存訓練',exact=True).click()
  page.wait_for_url('**/train?view=history',timeout=20000)
  page.reload();expect(page.get_by_text('上肢力量 · A',exact=True).first).to_be_visible()
  shot(page,'training-history-390');result['training']['historyText']=page.locator('body').inner_text()
  result['training']['afterSaveReload']=records(page)
  page.get_by_text('上肢力量 · A',exact=True).first.click()
  expect(page.get_by_label('第 4 組總重量 kg',exact=True).first).to_be_visible()
  for w,h in [(1440,900),(390,640),(320,568)]:
   page.set_viewport_size({'width':w,'height':h});page.evaluate('scrollTo(0,0)');shot(page,'training-reopened-'+str(w))
  result['training']['reopenedText']=page.locator('body').inner_text()
  result['training']['fourth']={'weight':page.get_by_label('第 4 組總重量 kg',exact=True).first.input_value(),'reps':page.get_by_label('第 4 組次數',exact=True).first.input_value(),'rpe':page.get_by_label('第 4 組 RPE',exact=True).first.input_value()}
  page.set_viewport_size({'width':1440,'height':900})
  params=quote(json.dumps({'from':setup['date'],'to':setup['date']},separators=(',',':')))
  page.goto(setup['baseUrl']+'/#/insights?workflow=A01&parameters='+params)
  expect(page.locator('[data-training-review]')).to_be_visible(timeout=25000)
  shot(page,'training-statistics-1440');result['training']['statistics']=page.locator('[data-training-review]').inner_text()
  context.storage_state(path=str(PRIVATE/(phase+'-post-save-state.json')),indexed_db=True)
  checkpoint();print(phase+' captured: recovery 6, training 6; errors '+str(len(result['errors'])),flush=True)
 finally:
  checkpoint();browser.close()
assert not result['errors'],result['errors']
