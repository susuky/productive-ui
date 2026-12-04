from pathlib import Path
import json,sys,re
from playwright.sync_api import sync_playwright,expect
ROOT=Path('/home/nvidia/ping/training-atlas')
OUT=Path(__file__).parent
setup=json.loads((ROOT/'.artifacts/v08/acceptance-probe/atlas-login.json').read_text())
phase=sys.argv[1] if len(sys.argv)>1 else 'after'
base=setup['baseUrl']
scripts=Path('/home/nvidia/ping/productive-ui/skills/productive-ui/scripts')
audit=(scripts/'audit-interface.mjs').read_text().replace('export function auditInterface','function auditInterface')
measure=(scripts/'measure-workspace.mjs').read_text().replace('export function measureWorkspace','function measureWorkspace')
results={'phase':phase,'captures':[],'checks':[],'errors':[]}
def save(): (OUT/(phase+'-observations.json')).write_text(json.dumps(results,ensure_ascii=False,indent=2))
def layout(p):return p.locator('[data-overview-block]').evaluate_all("xs=>xs.map(x=>({id:x.dataset.overviewBlock,width:x.dataset.width}))")
def snap(p,name,workspace):
 p.screenshot(path=str(OUT/(phase+'-'+name+'.png')),animations='disabled')
 m=p.evaluate("""() => {
 const rect=e=>e?.getBoundingClientRect().toJSON();
 const hit=e=>{if(!e)return false;const r=e.getBoundingClientRect();const h=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return !!h&&(h===e||e.contains(h));};
 const active=document.activeElement,row=active?.closest('.training-pending-row'),next=document.querySelector('tbody[data-next-set=true]:not([hidden])');
 return {viewport:[innerWidth,innerHeight],scrollY,overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth,active:{name:active?.getAttribute('name'),label:active?.getAttribute('aria-label'),value:active?.value,rect:rect(active),hit:hit(active),selectionStart:active?.selectionStart,selectionEnd:active?.selectionEnd},
 row:{id:row?.dataset.draftId,rect:rect(row)},completion:{rect:rect(row?.querySelector('.set-record-control button')),hit:hit(row?.querySelector('.set-record-control button'))},nextSet:next?.querySelector('[data-draft-id]')?.dataset.draftId,
 chrome:[...document.querySelectorAll('.topbar,.mobile-nav')].filter(x=>x.getClientRects().length).map(x=>({class:x.className,rect:rect(x)})),
 progress:document.querySelector('.session-set-progress')?.textContent,
 grid:document.querySelector('.overview-block-grid')?.className,
 blocks:[...document.querySelectorAll('[data-overview-block]')].map(x=>({id:x.dataset.overviewBlock,width:x.dataset.width,rect:rect(x)})),
 metricValues:[...document.querySelectorAll('[data-overview-metric]')].map(x=>({id:x.dataset.overviewMetric,text:x.innerText}))};
 }""")
 m.update({'name':name,'audit':p.evaluate('('+audit+'\n)',{'root':'.main-content'}),'measure':p.evaluate('('+measure+'\n)',{'workspace':workspace,'records':'.training-pending-row' if workspace=='.workout-editor' else '[data-overview-block]'})})
 results['captures'].append(m);save()
def load(p,route,sel):
 p.goto(base+'/#'+route);expect(p.locator(sel).first).to_be_visible(timeout=45000);p.wait_for_timeout(900);p.evaluate('window.scrollTo(0,0)')
def done(p):
 p.get_by_role('button',name='完成',exact=True).click()
 expect(p.get_by_role('button',name='編輯總覽',exact=True)).to_be_visible()
 expect(p.locator('.toast')).to_contain_text('已儲存')
def sync(p):
 if p.locator('.sync-indicator:visible').count():
  p.locator('.sync-indicator:visible').click()
  expect(p.locator('.sync-indicator:visible')).to_contain_text('紀錄已同步',timeout=30000)
 else:
  p.get_by_role('button',name='裝置與同步',exact=True).click()
  dialog=p.get_by_role('dialog');dialog.get_by_role('button',name='立即同步',exact=True).click()
  expect(dialog.get_by_role('button',name='立即同步',exact=True)).to_be_enabled(timeout=30000)
  dialog.get_by_role('button',name='關閉',exact=True).click()
with sync_playwright() as pw:
 browser=pw.chromium.launch(headless=True)
 context=browser.new_context(storage_state=setup['state'],viewport={'width':1440,'height':960},locale='zh-TW',timezone_id='Asia/Taipei',service_workers='block')
 p=context.new_page();p.clock.set_fixed_time(setup['at']);p.set_default_timeout(20000);p.on('pageerror',lambda e:results['errors'].append(str(e)))
 original=None;customized=False
 try:
  for width,height in [(1440,960),(390,640),(390,360),(320,568)]:
   p.set_viewport_size({'width':width,'height':height})
   load(p,'/overview','.overview-block-grid');snap(p,f'overview-{width}x{height}','.overview-block-grid')
   load(p,'/train?session='+setup['activeId'],'.routine-block');snap(p,f'training-{width}x{height}','.workout-editor')
   field=p.locator('tbody[data-next-set=true]:not([hidden]) input[name=weight]').first
   field.click();p.wait_for_timeout(150);snap(p,f'focus-weight-{width}x{height}','.workout-editor')
  p.set_viewport_size({'width':390,'height':640})
  load(p,'/train?session='+setup['activeId'],'.routine-block')
  field=p.locator('tbody[data-next-set=true]:not([hidden]) input[name=weight]').first;field.click()
  field.evaluate('el=>el.setSelectionRange(1,1)')
  snap(p,'focus-before-shrink-390x640','.workout-editor')
  p.set_viewport_size({'width':390,'height':360});p.wait_for_timeout(450)
  snap(p,'focus-after-shrink-390x360','.workout-editor')
  p.set_viewport_size({'width':390,'height':640});p.wait_for_timeout(450)
  snap(p,'focus-after-expand-390x640','.workout-editor')
  p.set_viewport_size({'width':1440,'height':960})
  load(p,'/overview','.overview-block-grid');original=layout(p)
  p.get_by_role('button',name='編輯總覽',exact=True).click()
  sleep=p.locator('[data-overview-block=sleep]')
  while layout(p)[0]['id']!='sleep':sleep.get_by_role('button',name='往前移動',exact=True).click()
  sleep.locator('select').select_option('6')
  done(p);customized=True;custom=layout(p);sync(p);p.reload();expect(p.locator('.overview-block-grid')).to_be_visible(timeout=45000);p.wait_for_timeout(700)
  results['checks'].append({'name':'custom order and width saved/reloaded','passed':layout(p)==custom})
  for width,height in [(1440,960),(390,640),(390,360),(320,568)]:
   p.set_viewport_size({'width':width,'height':height});p.evaluate('window.scrollTo(0,0)');p.wait_for_timeout(400);snap(p,f'custom-sleep-first-{width}x{height}','.overview-block-grid')
  p.get_by_role('button',name='編輯總覽',exact=True).click()
  p.locator('[data-overview-block=workout] select').select_option('12')
  p.get_by_role('button',name='取消',exact=True).click()
  results['checks'].append({'name':'cancel retains saved custom choice','passed':layout(p)==custom})
 finally:
  if customized and original:
   try:
    load(p,'/overview','.overview-block-grid')
    p.get_by_role('button',name='編輯總覽',exact=True).click()
    for index,item in enumerate(original):
     block=p.locator('[data-overview-block="'+item['id']+'"]')
     while next(i for i,x in enumerate(layout(p)) if x['id']==item['id'])>index:
      block.get_by_role('button',name='往前移動',exact=True).click()
     block.locator('select').select_option(item['width'])
    done(p);sync(p);p.reload();expect(p.locator('.overview-block-grid')).to_be_visible(timeout=45000)
    results['checks'].append({'name':'original layout restored without reset','passed':layout(p)==original})
   except Exception as e:results['errors'].append('restore: '+str(e))
  save();context.close();browser.close()
print(json.dumps({'phase':phase,'checks':results['checks'],'errors':results['errors'],'captures':len(results['captures'])},ensure_ascii=False))
