import os,json,re
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
ROOT=Path('/home/nvidia/ping/training-atlas');CASE=Path('/home/nvidia/ping/productive-ui/docs/cases/products/atlas/v08/iteration-12')
setup=json.loads((ROOT/'.artifacts/v08/iteration-12/atlas-login.json').read_text())
phase=os.environ.get('ATLAS_TEST_PHASE','before');OUT=CASE/phase;OUT.mkdir(parents=True,exist_ok=True)
observations=[];errors=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(headless=True,channel='chrome')
 ctx=b.new_context(storage_state=setup['state'],viewport={'width':1440,'height':900},locale='zh-TW',timezone_id='Asia/Taipei',service_workers='block')
 p=ctx.new_page();p.clock.set_fixed_time(setup['at']);p.on('pageerror',lambda e:errors.append(str(e)))
 def settle():
  expect(p.locator('.daily-detail-reading strong')).not_to_have_text('—',timeout=45000)
  p.evaluate('document.fonts.ready');p.wait_for_timeout(200)
 def goto(route):
  p.goto(setup['baseUrl']+'/#'+route);settle()
 def capture(name):
  p.evaluate('window.scrollTo(0,0)');p.wait_for_timeout(100)
  data=p.evaluate("""()=>{const rect=s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,bottom:r.bottom}};const plot=rect('.daily-trend-plot');const nav=document.querySelector('.mobile-nav');const edge=nav&&getComputedStyle(nav).display!=='none'?nav.getBoundingClientRect().top:innerHeight;const h=document.querySelector('.health-heading h1');const r=document.createRange();r.selectNodeContents(h);return {viewport:{width:innerWidth,height:innerHeight},route:location.hash,reading:document.querySelector('.daily-detail-reading').innerText,legend:document.querySelector('.trend-readout')?.innerText,heading:rect('.health-heading h1'),headingTextFragments:r.getClientRects().length,plot,chartVisibleHeight:Math.max(0,Math.min(edge,plot.bottom)-Math.max(0,plot.y)),unobstructedBottom:edge,customForm:rect('.health-period-custom'),overflow:document.documentElement.scrollWidth>innerWidth,series:document.querySelector('.trend-line')?.getAttribute('d'),periodMarks:[...document.querySelectorAll('.chart-average-period')].map(e=>({from:e.dataset.from,to:e.dataset.to,text:e.textContent})),links:[...document.querySelectorAll('.daily-detail-links a')].map(e=>({text:e.innerText,href:e.getAttribute('href')}))}}""")
  p.screenshot(path=str(OUT/(name+'.png')))
  (OUT/(name+'.txt')).write_text(p.locator('body').inner_text())
  observations.append({'name':name,**data})
 for w,h in [(1440,900),(390,640),(320,568)]:
  p.set_viewport_size({'width':w,'height':h});goto('/body/night?metric=hrv&date=2026-12-04');capture('night-'+str(w))
 p.set_viewport_size({'width':390,'height':640});goto('/body/night?metric=hrv&date=2026-12-04')
 p.get_by_role('button',name='前一天',exact=True).click();settle()
 p.get_by_role('button',name='自訂',exact=True).click()
 p.get_by_label('開始',exact=True).fill('2026-11-20');p.get_by_label('結束',exact=True).fill('2026-12-03')
 p.get_by_role('button',name='套用',exact=True).click();settle()
 original=p.url;reading=p.locator('.daily-detail-reading').inner_text()
 p.get_by_role('link',name='查看這晚睡眠',exact=True).click()
 expect(p.locator('.health-heading h1')).to_have_text('睡眠')
 p.get_by_role('link',name='返回',exact=True).click();settle()
 assert p.url==original,(p.url,original)
 p.reload();settle();assert p.url==original
 assert p.locator('.daily-detail-reading').inner_text()==reading
 capture('custom-return-390')
 (CASE/(phase+'-measurements.json')).write_text(json.dumps({'phase':phase,'setupFixture':setup['fixture'],'observations':observations,'sleepReturnReload':True,'browserErrors':errors},ensure_ascii=False,indent=2)+'\n')
 ctx.close();b.close()
print(json.dumps({'phase':phase,'captures':len(observations),'sleepReturnReload':True,'errors':errors,'measurements':[{'name':o['name'],'plotY':o['plot']['y'],'visibleHeight':o['chartVisibleHeight'],'headingLines':o['headingTextFragments']} for o in observations]},ensure_ascii=False))
