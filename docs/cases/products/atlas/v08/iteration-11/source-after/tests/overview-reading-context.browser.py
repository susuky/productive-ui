"""Matched daily reading, layout preview and short input checks."""
import json,os
from pathlib import Path
from urllib.parse import urlparse,parse_qs
from uuid import uuid4
from playwright.sync_api import sync_playwright,expect

ROOT=Path(__file__).resolve().parents[1]
setup=json.loads(Path(os.environ['ATLAS_TEST_SETUP']).read_text())
base=setup['baseUrl'].rstrip('/')
assert urlparse(base).hostname in ('localhost','127.0.0.1','::1')
assert 'Atlas V08' in setup['name']
out=Path(os.environ['ATLAS_TEST_OUTPUT']);out.mkdir(parents=True,exist_ok=True)
result={'checks':[],'errors':[],'measurements':{},'cleanup':{},'audits':{},'workspace':{},'method':'Matched Chrome viewports; 390x360 is reduced browser height, not a physical keyboard session.'}
skill=Path(os.environ.get('ATLAS_TEST_SKILL',ROOT.parent/'productive-ui/skills/productive-ui/scripts'))
audit_source=(skill/'audit-interface.mjs').read_text().replace('export function auditInterface','function auditInterface')
meter_source=(skill/'measure-workspace.mjs').read_text().replace('export function measureWorkspace','function measureWorkspace')
def persist():(out/'results.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
with sync_playwright() as pw:
 browser=pw.chromium.launch(headless=True,channel='chrome')
 ctx=browser.new_context(storage_state=setup['state'],viewport={'width':1440,'height':900},locale='zh-TW',timezone_id='Asia/Taipei',service_workers='block')
 p=ctx.new_page();p.clock.set_fixed_time(setup['at']);p.set_default_timeout(15000)
 p.on('pageerror',lambda e:result['errors'].append(str(e)))
 def check(name,passed,**details):
  result['checks'].append({'name':name,'passed':bool(passed),**details});persist()
 def snap(name):
  p.wait_for_timeout(350);p.screenshot(path=out/(name+'.png'),animations='disabled')
  (out/(name+'.txt')).write_text(p.locator('body').inner_text())
  if name.startswith(('overview-','recovery-','short-active')):
   result['audits'][name]=p.evaluate('options=>{'+audit_source+';return auditInterface(options)}',{'root':'.main-content'})
   if name.startswith('overview-'):selectors={'workspace':'.today-overview','records':'[data-overview-block]','text':'.today-workout h2'}
   elif name.startswith('recovery-'):selectors={'workspace':'.daily-detail-chart','records':'.daily-recovery-context>a','text':'.daily-detail-reading strong'}
   else:selectors={'workspace':'.workout-editor','records':'.training-pending-row','text':'tbody[data-next-set=true] input[name=weight]'}
   result['workspace'][name]=p.evaluate('options=>{'+meter_source+';return measureWorkspace(options)}',selectors)
 def viewport(w,h):p.set_viewport_size({'width':w,'height':h});p.wait_for_timeout(300)
 def top():p.evaluate('scrollTo(0,0)');p.wait_for_timeout(200)
 def rows(kind):
  r=p.request.get(base+'/v1/records/'+kind+'?limit=500');assert r.ok
  return [r for r in r.json() if not r.get('deletedAt')]
 def write(kind,row,data,remove=False):
  csrf=p.request.get(base+'/v1/auth/session').json()['csrf']
  r=p.request.post(base+'/v1/records/'+kind,headers={'x-csrf-token':csrf},data={'action':'delete' if remove else 'put','schemaVersion':1,'opId':str(uuid4()),'entityId':row['id'],'baseRevision':row['revision'],'data':data})
  assert r.ok and r.json().get('status')=='applied'
 def sync():
  device=p.get_by_role('button',name='裝置與同步',exact=True)
  if '#/overview' in p.url:
   expect(device).to_be_visible(timeout=45000);device.click();d=p.get_by_role('dialog');d.get_by_role('button',name='立即同步',exact=True).click()
   expect(d.get_by_role('button',name='立即同步',exact=True)).to_be_enabled(timeout=45000);d.get_by_role('button',name='關閉',exact=True).click()
  else:
   control=p.locator('.sync-indicator:visible');control.click();expect(control).to_contain_text('紀錄已同步',timeout=45000)
 def rects():
  return p.locator('[data-overview-block]').evaluate_all("""els=>{const grid=document.querySelector('[data-overview-block-grid]').getBoundingClientRect();return els.map(el=>{const r=el.getBoundingClientRect();return {id:el.dataset.overviewBlock,width:Number(el.dataset.width),x:r.x-grid.x,y:r.y-grid.y,w:r.width,h:r.height}})}""")
 def menu(block,open=True):
  det=block.locator('.overview-block-options')
  if det.evaluate('el=>el.open')!=open:det.locator('summary').click()
 def overview():
  p.goto(base+'/#/overview');expect(p.get_by_role('button',name='編輯總覽',exact=True)).to_be_visible(timeout=45000)
 originals=[];layouts=[]
 try:
  overview();expect(p.locator('.today-workout-progress')).to_contain_text('2 / 12',timeout=45000)
  originals=[r for r in rows('sets') if r['data'].get('sessionId')==setup['activeId']]
  layouts=[r for r in rows('preferences') if r['data'].get('key')=='overview_layout']
  result['asset']=p.locator('script[type=module][src]').get_attribute('src')
  for w,h in [(1440,900),(390,640),(320,568)]:
   viewport(w,h);top();snap(f'overview-normal-{w}x{h}');normal=rects()
   p.get_by_role('button',name='編輯總覽',exact=True).click();top();snap(f'overview-edit-{w}x{h}');edited=rects()
   result['measurements'][f'overviewDefault{w}']={'normal':normal,'editing':edited,'duplicateTitles':p.locator('.overview-block-tools strong:visible').count()}
   compare=all(abs(a[k]-b[k])<2 for a,b in zip(normal[:6],edited[:6]) for k in ('x','y','w','h'))
   check(f'Editing preserves six summary rectangles at {w}',compare)
   if w==1440:
    start=[r['id'] for r in rects()]
    p.locator('[data-overview-block=recovery] .overview-block-handle').drag_to(p.locator('[data-overview-block=sleep]'))
    actual=[r['id'] for r in rects()]
    check('Actual pointer drag moves the module',actual.index('sleep')<actual.index('recovery') and actual!=start)
   p.get_by_role('button',name='取消',exact=True).click()
  viewport(1440,900);top();p.get_by_role('button',name='編輯總覽',exact=True).click()
  sleep=p.locator('[data-overview-block=sleep]');menu(sleep);sleep.get_by_role('button',name='往前移動',exact=True).click();menu(sleep);sleep.locator('select').select_option('6');menu(sleep,False)
  vo=p.locator('[data-overview-block="metric:vo2max"]');menu(vo);vo.get_by_role('button',name='隱藏 VO₂max（估計）',exact=True).click()
  top();snap('layout-custom-preview-1440x900');intended=rects()
  p.get_by_role('button',name='完成',exact=True).click();p.reload();expect(p.get_by_role('button',name='編輯總覽',exact=True)).to_be_visible(timeout=45000)
  top();snap('layout-custom-saved-1440x900');saved=rects()
  result['measurements']['customPreview']={'editing':intended,'saved':saved}
  check('Custom order width and hide match saved layout',[(r['id'],r['width']) for r in intended]==[(r['id'],r['width']) for r in saved])
  check('Custom preview preserves summary rectangles',all(abs(a[k]-b[k])<2 for a,b in zip(intended[:5],saved[:5]) for k in ('x','y','w','h')))
  viewport(320,568);top();p.get_by_role('button',name='編輯總覽',exact=True).click();recovery=p.locator('[data-overview-block=recovery]');recovery.locator('.overview-block-options summary').focus();recovery.locator('.overview-block-options summary').press('Enter')
  check('Keyboard opens the narrow adjustment menu',recovery.locator('.overview-block-options').evaluate('el=>el.open'))
  snap('layout-options-320x568');box=recovery.locator('.overview-block-menu').bounding_box();nav=p.locator('.mobile-nav').bounding_box()
  width_label=recovery.locator('.overview-block-menu>label>span').bounding_box()
  check('Narrow width label remains on one line',bool(width_label and width_label['height']<25),box=width_label)
  check('Options remain reachable at 320',bool(box and box['x']>=0 and box['x']+box['width']<=320 and box['y']>=0 and box['y']+box['height']<=nav['y']),box=box)
  p.get_by_role('button',name='取消',exact=True).click()
  p.get_by_role('button',name='編輯總覽',exact=True).click();p.get_by_role('button',name='重設版面',exact=True).click();p.get_by_role('button',name='完成',exact=True).click()
  expect(p.get_by_role('button',name='編輯總覽',exact=True)).to_be_visible()
  expect(p.locator('.toast')).to_have_count(0,timeout=12000)
  viewport(390,640);top();p.get_by_role('button',name='繼續訓練',exact=True).click();expect(p.locator('.workout-editor')).to_be_visible()
  bench=p.locator('.routine-block').filter(has=p.locator('h3').filter(has_text='槓鈴臥推'))
  third=bench.locator('tbody[data-next-set=true] .training-pending-row')
  third.locator('input[name=weight]').fill('67.5');third.locator('input[name=reps]').fill('7');third.locator('select[name=effort]').select_option('8.5')
  viewport(390,360);third.locator('input[name=weight]').focus();p.wait_for_timeout(350);snap('short-active-390x360')
  result['measurements']['shortInput']=p.evaluate("""()=>{const rect=e=>{if(!e||!e.getClientRects().length)return null;const r=e.getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height,bottom:r.bottom}};const row=document.activeElement.closest('.training-pending-row');const rows=[...row.closest('table').querySelectorAll('.training-pending-row')];return {viewport:{width:innerWidth,height:innerHeight,visualHeight:visualViewport?.height,offsetTop:visualViewport?.offsetTop},row:rect(row),next:rect(rows[rows.indexOf(row)+1]),nav:rect(document.querySelector('.mobile-nav')),header:rect(document.querySelector('.topbar')),focused:document.activeElement.name,overflow:document.documentElement.scrollWidth>innerWidth}}""")
  s=result['measurements']['shortInput'];bottom=min(360,s['nav']['y'] if s['nav'] else 360)
  check('Focused field is fully reachable in the short viewport',result['workspace']['short-active-390x360']['primaryText']['bounds']['fullyVisible'])
  check('Short focused state reclaims bottom navigation',s['nav'] is None)
  check('Active and following set fit short focused viewport',s['row']['y']>=s['header']['bottom']-1 and s['next'] and s['next']['bottom']<=bottom+1,observed=s)
  third.locator('input[name=weight]').blur();expect(p.locator('.mobile-nav')).to_be_visible();check('Navigation returns after blur',p.locator('.mobile-nav').is_visible())
  third.locator('input[name=weight]').focus();viewport(640,390);expect(p.locator('.mobile-nav')).to_be_visible();check('Navigation returns on landscape rotation',p.locator('.mobile-nav').is_visible())
  viewport(390,640);expect(p.locator('.mobile-nav')).to_be_visible();check('Navigation returns on taller viewport',p.locator('.mobile-nav').is_visible())
  viewport(390,360);third.locator('input[name=weight]').focus();p.go_back();expect(p.get_by_role('button',name='繼續訓練',exact=True)).to_be_visible();expect(p.locator('.mobile-nav')).to_be_visible();check('Navigation returns after browser Back',p.locator('.mobile-nav').is_visible())
  viewport(390,640);p.get_by_role('button',name='繼續訓練',exact=True).click()
  third.locator('input[name=weight]').fill('67.5');third.locator('input[name=reps]').fill('7');third.locator('select[name=effort]').select_option('8.5')
  bench.get_by_role('button',name='記錄第 3 組',exact=True).click();expect(p.locator('.session-set-progress')).to_contain_text('3 / 12')
  p.locator('.mobile-nav a[href="#/overview"]').click();p.reload();expect(p.locator('.today-workout-progress')).to_contain_text('3 / 12',timeout=45000);sync()
  completed=[r for r in rows('sets') if r['data'].get('sessionId')==setup['activeId'] and r['data'].get('position')==2 and r['data'].get('status')=='completed']
  check('Edited record persists exact values through return and reload',any(all(r['data'].get(k)==v for k,v in {'weight':67.5,'reps':7,'effort':8.5}.items()) for r in completed))
  p.locator('[data-overview-metric=recovery]').click();expect(p.locator('.daily-detail-reading strong')).not_to_have_text('—')
  for w,h in [(1440,900),(390,640),(320,568)]:
   viewport(w,h);top();snap(f'recovery-{w}x{h}')
   m=p.evaluate("""()=>{const rect=e=>{const r=e.getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height,bottom:r.bottom}};return {reading:rect(document.querySelector('.daily-detail-reading')),metrics:[...document.querySelectorAll('.daily-recovery-context>a')].map(e=>({text:e.innerText,href:e.getAttribute('href'),...rect(e)})),nav:rect(document.querySelector('.mobile-nav')),plot:rect(document.querySelector('.daily-trend')),overflow:document.documentElement.scrollWidth>innerWidth}}""")
   result['measurements'][f'recovery{w}']=m
   check(f'Recovery score and all contributing values share first viewport at {w}',all(x['bottom']<=min(h,m['nav']['y'] if m['nav']['height'] else h) for x in m['metrics']) and m['reading']['bottom']<=h)
  viewport(390,640);top();p.get_by_role('button',name='7 天',exact=True).click();expect(p.get_by_role('button',name='7 天',exact=True)).to_have_attribute('aria-pressed','true')
  p.get_by_role('button',name='自訂',exact=True).click();p.get_by_label('開始',exact=True).fill('2026-11-20');p.get_by_label('結束',exact=True).fill('2026-12-03');p.get_by_role('button',name='套用',exact=True).click()
  p.locator('.daily-detail-history summary').click();p.locator('.daily-detail-history').get_by_role('button',name='2026-12-03',exact=True).click();top();snap('recovery-custom-selected-390x640')
  before_url=p.url;reading=p.locator('.daily-detail-reading').inner_text();values=p.locator('.daily-recovery-context').inner_text()
  p.get_by_role('link',name='查看這晚睡眠',exact=True).click();expect(p.locator('.health-heading h1')).to_contain_text('睡眠');snap('selected-sleep-390x640')
  sleep_url=p.url;p.get_by_role('link',name='返回',exact=True).click();p.reload();expect(p.locator('.daily-detail-reading')).to_contain_text('2026/12/03');top();snap('recovery-return-reload-390x640')
  check('Selected recovery range and exact readings survive sleep return and reload',p.url==before_url and p.locator('.daily-detail-reading').inner_text()==reading and p.locator('.daily-recovery-context').inner_text()==values,before=before_url,after=p.url,sleep=sleep_url,reading=reading,values=values)
  check('No horizontal overflow in recovery and active input',not any(result['measurements'][f'recovery{w}']['overflow'] for w in [1440,390,320]) and not s['overflow'])
 finally:
  try:
   lookup={r['id']:r for r in originals}
   for r in rows('sets'):
    if r['id'] in lookup and r['data']!=lookup[r['id']]['data']:write('sets',r,lookup[r['id']]['data'])
   old={r['id']:r for r in layouts}
   for r in rows('preferences'):
    if r['data'].get('key')=='overview_layout':write('preferences',r,old[r['id']]['data'] if r['id'] in old else {},r['id'] not in old)
   overview();sync()
   result['cleanup']={'restoredSets':len(originals),'remainingLayouts':len([r for r in rows('preferences') if r['data'].get('key')=='overview_layout'])}
  finally:
   persist();ctx.close();browser.close()
print(json.dumps({'asset':result.get('asset'),'checks':result['checks'],'errors':result['errors'],'cleanup':result['cleanup']},ensure_ascii=False))
if os.environ.get('ATLAS_EXPECT_FIXED')=='1':assert all(r['passed'] for r in result['checks']) and not result['errors']
