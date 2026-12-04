from pathlib import Path
import json,sys,shutil
from playwright.sync_api import sync_playwright,expect
repo=Path('/home/nvidia/ping/training-atlas')
out=repo/'.artifacts/v08/iteration-4'
setup=json.loads((repo/'.artifacts/v08/acceptance-probe/atlas-login.json').read_text())
phase=sys.argv[1] if len(sys.argv)>1 else 'after'
scripts=Path('/home/nvidia/ping/productive-ui/skills/productive-ui/scripts')
audit=(scripts/'audit-interface.mjs').read_text().replace('export function auditInterface','function auditInterface')
measure=(scripts/'measure-workspace.mjs').read_text().replace('export function measureWorkspace','function measureWorkspace')
results=[]
with sync_playwright() as pw:
 browser=pw.chromium.launch(headless=True)
 for width,height in [(1440,960),(390,640),(320,568)]:
  context=browser.new_context(storage_state=setup['state'],viewport={'width':width,'height':height},locale='zh-TW',timezone_id='Asia/Taipei',service_workers='block')
  page=context.new_page();page.clock.set_fixed_time(setup['at']);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  for name,route in [('overview','/overview'),('training','/train?session='+setup['activeId'])]:
   page.goto(setup['baseUrl']+'/#'+route);expect(page.locator('.overview-block-grid' if name=='overview' else '.training-page')).to_be_visible(timeout=45000);page.wait_for_timeout(1100);page.evaluate('window.scrollTo(0,0)');page.screenshot(path=str(out/f'{phase}-{name}-{width}x{height}.png'),animations='disabled')
   state=page.evaluate("""() => ({viewport:[innerWidth,innerHeight],text:document.querySelector('.main-content').innerText,grid:document.querySelector('.overview-block-grid')?.className,overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth,header:[...document.querySelectorAll('.topbar,.page-heading,.mobile-nav')].map(x=>({class:x.className,rect:x.getBoundingClientRect().toJSON()})),blocks:[...document.querySelectorAll('[data-overview-block]')].map(x=>({id:x.dataset.overviewBlock,width:x.dataset.width,rect:x.getBoundingClientRect().toJSON()})),metricValues:[...document.querySelectorAll('[data-overview-metric]')].map(x=>({id:x.dataset.overviewMetric,text:x.innerText}))})""")
   state.update({'page':name,'errors':list(errors),'audit':page.evaluate('('+audit+'\n)',{'root':'.main-content'}),'measure':page.evaluate('('+measure+'\n)',{'workspace':'.overview-block-grid' if name=='overview' else '.training-page','records':'[data-overview-block]' if name=='overview' else '.training-pending-row'})});results.append(state)
  context.close()
 browser.close()
(out/(phase+'-observations.json')).write_text(json.dumps(results,ensure_ascii=False,indent=2))
print(json.dumps([{'page':x['page'],'viewport':x['viewport'],'grid':x['grid'],'overflow':x['overflow'],'blocks':[{k:v for k,v in y.items() if k in ['id','width']}|{'top':y['rect']['top'],'height':y['rect']['height']} for y in x['blocks'][:9]],'audit':x['audit']['findings'],'errors':x['errors']} for x in results],ensure_ascii=False))
