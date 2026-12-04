from pathlib import Path
import json
from playwright.sync_api import sync_playwright,expect
R=Path('/home/nvidia/ping/training-atlas')
O=Path('/home/nvidia/ping/productive-ui/docs/cases/products/atlas/v08/iteration-7')
O.mkdir(exist_ok=True)
S=json.loads((R/'.artifacts/v08/acceptance-probe/atlas-login.json').read_text())
CSS="""
@container workspace (max-width:18rem){.overview-block-grid.has-dashboard-composition:not(.is-editing){grid-template-columns:repeat(2,minmax(0,1fr))}.overview-block-grid.has-dashboard-composition:not(.is-editing)>.overview-layout-block[data-width="3"]{grid-column:span 1}.overview-block-grid.has-dashboard-composition:not(.is-editing)>.overview-layout-block:is([data-width="6"],[data-width="12"]){grid-column:span 2}.today-health-values strong{font-size:1.65rem}}

.today-health-values{border:0;border-radius:0;background:transparent}
.today-health-values>a{border-radius:6px}
.today-health-values [data-overview-metric=hrv] strong{color:var(--ink)}
.overview-layout-block:is([data-overview-block=hrv],[data-overview-block=rhr]) .today-health-values{border-top:1px solid var(--line)}
.today-quick{border:0;border-top:1px solid var(--line);border-radius:0;background:transparent}
.today-energy,.today-week{border:0;border-top:1px solid var(--line);border-radius:0;background:transparent}
.today-workout-heading>a.today-workout-context{width:auto;min-height:44px;font-size:.75rem;white-space:nowrap;padding-inline:.4rem;margin-inline-start:auto}
.today-workout-context+a{margin-inline-start:0}
"""
(O/'narrow-prototype.css').write_text(CSS)
rows=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(headless=True,channel='chrome')
 c=b.new_context(storage_state=S['state'],viewport={'width':1440,'height':960},locale='zh-TW',timezone_id='Asia/Taipei',service_workers='block',reduced_motion='reduce')
 p=c.new_page();p.clock.set_fixed_time(S['at'])
 for variant in ['compact']:
  for w,h in [(320,568)]:
   p.set_viewport_size({'width':w,'height':h});p.goto(S['baseUrl']+'/#/overview');expect(p.locator('.today-workout')).to_be_visible(timeout=45000);p.evaluate('document.fonts.ready');p.wait_for_timeout(400)
   if variant!='before':p.add_style_tag(content=CSS)
   if variant=='compact':
    p.evaluate("""() => {const box=document.querySelector('.today-workout-advice'),a=box?.querySelector('a'),head=document.querySelector('.today-workout-heading');if(a&&box.dataset.overviewRecoveryChoice==='plan'&&!box.querySelector('p')){a.className='today-workout-context';head.insertBefore(a,head.lastElementChild);box.remove();}}""")
   p.wait_for_timeout(100);p.screenshot(path=str(O/(variant+'-narrow-'+str(w)+'.png')),animations='disabled')
   rows.append(p.evaluate("""({variant})=>{const r=e=>e?.getBoundingClientRect().toJSON();return {variant,viewport:[innerWidth,innerHeight],workout:r(document.querySelector('.today-workout')),action:r(document.querySelector('.today-workout>.btn.primary')),progress:document.querySelector('.today-workout-progress')?.textContent,metrics:[...document.querySelectorAll('[data-overview-metric]')].map(e=>({id:e.dataset.overviewMetric,value:e.innerText,href:e.getAttribute('href'),rect:r(e)})),blocks:[...document.querySelectorAll('[data-overview-block]')].map(e=>({id:e.dataset.overviewBlock,width:e.dataset.width})),overflow:document.documentElement.scrollWidth>innerWidth};}""",{'variant':variant}))
 c.close();b.close()
(O/'narrow-prototype-results.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n')
print(json.dumps([{'variant':x['variant'],'width':x['viewport'][0],'actionBottom':x['action']['bottom'],'workoutBottom':x['workout']['bottom'],'overflow':x['overflow']} for x in rows]))
