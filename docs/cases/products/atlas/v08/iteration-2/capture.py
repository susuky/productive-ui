import os,json,time,sys
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
OUT=Path(__file__).resolve().parent
FIX=json.loads((OUT/'fixture.json').read_text())
BASE=os.environ.get('ATLAS_BASE_URL','http://127.0.0.1:3015')
PHASE=sys.argv[1] if len(sys.argv)>1 else 'before'
SECRET=os.environ['ATLAS_TEST_PASSWORD']
ROUTES=[('overview','/overview'),('steps','/body/today?date='+FIX['day']),('sleep','/body/sleep?date='+FIX['day']),('training','/train?session='+FIX['activeId']),('nutrition','/nutrition?date='+FIX['day']),('journal','/journal'),('plans','/plans')]
measurements=[]
with sync_playwright() as pw:
 browser=pw.chromium.launch(headless=True)
 for width,height in [(1440,960),(390,844),(360,640),(390,640),(320,568)]:
  context=browser.new_context(viewport={'width':width,'height':height},locale='zh-TW',timezone_id='Asia/Taipei',service_workers='block',has_touch=width<600,is_mobile=width<600)
  page=context.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.clock.set_fixed_time(FIX['at'])
  page.goto(BASE)
  page.get_by_label('帳號',exact=True).fill(FIX['name'])
  page.get_by_label('密碼',exact=True).fill(SECRET)
  page.get_by_role('button',name='登入',exact=True).click()
  expect(page.get_by_role('heading',name='今日',exact=True)).to_be_visible(timeout=45000)
  expect(page.locator('[data-overview-metric="sleep"] strong')).not_to_have_text('—',timeout=45000)
  for name,route in ROUTES if width==1440 else ROUTES[:4]:
   start=time.perf_counter()
   page.goto(BASE+'/#'+route)
   expect(page.locator('.main-content')).to_be_visible()
   page.wait_for_timeout(1200)
   page.evaluate('window.scrollTo(0,0)')
   page.screenshot(path=str(OUT/(PHASE+'-'+name+'-'+(str(width)+'x'+str(height) if (width,height) in [(390,640),(320,568)] else str(width))+'.png')),animations='disabled')
   state=page.evaluate('''() => ({width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight,headings:[...document.querySelectorAll('h1,h2')].filter(x=>x.getBoundingClientRect().width).map(x=>x.textContent),body:document.querySelector('.main-content').innerText.slice(0,1200),action:[...document.querySelectorAll('.today-workout>.btn')].map(x=>({name:x.textContent,top:x.getBoundingClientRect().top,bottom:x.getBoundingClientRect().bottom})),trainingRows:[...document.querySelectorAll('.training-pending-row')].filter(x=>x.getBoundingClientRect().height).map(x=>({status:x.dataset.recordStatus,top:x.getBoundingClientRect().top,bottom:x.getBoundingClientRect().bottom})),sleepPlotTop:document.querySelector('.sleep-stage-plot')?.getBoundingClientRect().top,metrics:[...document.querySelectorAll('[data-overview-metric]')].map(x=>({key:x.dataset.overviewMetric,text:x.textContent}))})''')
   state.update({'route':route,'page':name,'viewport':[width,height],'elapsedMs':round((time.perf_counter()-start)*1000),'pageErrors':list(errors)})
   measurements.append(state)
  context.close()
 browser.close()
(OUT/(PHASE+'-observations.json')).write_text(json.dumps(measurements,ensure_ascii=False,indent=2))
print(json.dumps([{'page':x['page'],'viewport':x['viewport'],'headings':x['headings'][:5],'overflow':x['scrollWidth']-x['width'],'action':x['action'],'errors':x['pageErrors']} for x in measurements],ensure_ascii=False))
