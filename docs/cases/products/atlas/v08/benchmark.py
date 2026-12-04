exec((__import__('pathlib').Path(__file__).parent/'capture.py').read_text().split('measurements=[]')[0])
from statistics import median
audit=Path('/home/nvidia/ping/productive-ui/skills/productive-ui/scripts/audit-interface.mjs').read_text().replace('export function','function')
meter=Path('/home/nvidia/ping/productive-ui/skills/productive-ui/scripts/measure-workspace.mjs').read_text().replace('export function','function')
results=[]
with sync_playwright() as pw:
 browser=pw.chromium.launch(headless=True)
 for width,height in [(1440,960),(390,844),(360,640)]:
  context=browser.new_context(viewport={'width':width,'height':height},locale='zh-TW',timezone_id='Asia/Taipei',service_workers='block',has_touch=width<600,is_mobile=width<600)
  page=context.new_page();page.clock.set_fixed_time(FIX['at']);errors=[];logs=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.on('console',lambda m:logs.append(m.text) if m.type=='error' else None)
  page.goto(BASE);page.get_by_label('帳號',exact=True).fill(FIX['name']);page.get_by_label('密碼',exact=True).fill(SECRET);page.get_by_role('button',name='登入',exact=True).click()
  expect(page.locator('[data-overview-metric="sleep"] strong')).not_to_have_text('—',timeout=45000)
  page.wait_for_timeout(300);page.evaluate('window.scrollTo(0,0)')
  item={'viewport':[width,height]}
  item['overviewAudit']=page.evaluate('()=>{'+audit+';return auditInterface({root:".main-content",minTextPx:12,targetPx:24})}')
  item['overviewWorkspace']=page.evaluate('()=>{'+meter+';return measureWorkspace({workspace:".overview-block-grid",records:".overview-layout-block",text:".today-workout h2"})}')
  item['values']=page.locator('[data-overview-metric]').evaluate_all('els=>els.map(x=>({key:x.dataset.overviewMetric,value:x.querySelector("strong")?.textContent,href:x.getAttribute("href")}))')
  item['action']=page.locator('.today-workout>.btn').evaluate('el=>{const r=el.getBoundingClientRect();const hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return{top:r.top,bottom:r.bottom,reachable:!!hit&&(hit===el||el.contains(hit))}}')
  durations={'continueWorkout':[],'openSleep':[]}
  for _ in range(5):
   page.goto(BASE+'/#/overview');expect(page.locator('.today-workout>.btn')).to_be_visible();t=time.perf_counter()
   page.locator('.today-workout>.btn').click()
   expect(page.locator('.routine-block').first).to_be_visible(timeout=15000)
   page.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))')
   durations['continueWorkout'].append(round((time.perf_counter()-t)*1000,1))
   page.goto(BASE+'/#/overview');expect(page.locator('[data-overview-metric="sleep"]')).to_be_visible();t=time.perf_counter()
   page.locator('[data-overview-metric="sleep"]').click()
   expect(page.locator('.sleep-stage-plot').first).to_be_visible(timeout=15000)
   page.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))')
   durations['openSleep'].append(round((time.perf_counter()-t)*1000,1))
  item['journeysMs']={k:{'samples':v,'median':median(v)} for k,v in durations.items()}
  item['sleepSegments']=page.locator('.sleep-stage-plot').first.locator('[data-sleep-stage]').evaluate_all('els=>els.map(x=>({stage:x.dataset.sleepStage,start:x.dataset.start,end:x.dataset.end}))')
  item['sleepAudit']=page.evaluate('()=>{'+audit+';return auditInterface({root:".main-content",minTextPx:12,targetPx:24})}')
  page.goto(BASE+'/#/body/today?date='+FIX['day']);expect(page.locator('.wellness-steps')).to_be_visible(timeout=15000);page.wait_for_timeout(500);page.evaluate('window.scrollTo(0,0)')
  item['steps']=page.locator('.wellness-steps').evaluate('el=>({top:el.getBoundingClientRect().top,value:el.querySelector(".wellness-big").textContent,bars:el.querySelectorAll(".trend-day-bar").length,lines:el.querySelectorAll(".trend-line").length})')
  item['healthAudit']=page.evaluate('()=>{'+audit+';return auditInterface({root:".main-content",minTextPx:12,targetPx:24})}')
  item['pageErrors']=errors;item['consoleErrors']=logs
  results.append(item);context.close()
 browser.close()
(OUT/(PHASE+'-benchmark.json')).write_text(json.dumps(results,ensure_ascii=False,indent=2))
print(json.dumps([{'viewport':x['viewport'],'action':x['action'],'steps':x['steps'],'timings':x['journeysMs'],'pageErrors':x['pageErrors']} for x in results],ensure_ascii=False))
