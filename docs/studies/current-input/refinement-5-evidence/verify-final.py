from pathlib import Path
from playwright.sync_api import sync_playwright
from datetime import datetime,timezone
import json,csv
r=Path('/home/nvidia/ping/productive-ui');out=r/'docs/studies/current-input/refinement-5-evidence/final';out.mkdir(parents=True,exist_ok=True)
origin='http://127.0.0.1:5840/studies/current-input'
fixture=r/'docs/reviews/v08/ordinary-final-cold-14/aftertaste-2026-12-05.json'
observations=[];checks=[]
def check(name,passed,data=None):
 checks.append({'name':name,'passed':bool(passed),'data':data})
def shot(p,name):
 p.screenshot(path=str(out/(name+'.png')))
def big(p):
 p.evaluate("""()=>{const sizes=[...document.querySelectorAll('*')].map(e=>[e,getComputedStyle(e).fontSize]);for(const[e,n]of sizes)e.style.fontSize=parseFloat(n)*2+'px'}""")
with sync_playwright() as pw:
 browser=pw.chromium.launch(channel='chrome',headless=True)
 for rev in [5]:
  c=browser.new_context(viewport={'width':1440,'height':900},accept_downloads=True)
  p=c.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto(f'{origin}/new-product/refinement-{rev}/app/',wait_until='networkidle')
  p.locator('#dataMenu summary').click()
  with p.expect_file_chooser() as chooser:p.locator('#importNotes').click()
  chooser.value.set_files(str(fixture))
  p.locator('#noteList [data-open]').filter(has_text='雪線莊園・肯亞 SL28 冬季批次').wait_for()
  check(f'A R{rev} real import action closes menu',not p.locator('#dataMenu').get_attribute('open'))
  p.locator('#noteList [data-open]').filter(has_text='雪線莊園・肯亞 SL28 冬季批次').click()
  p.wait_for_timeout(100)
  shot(p,f'A-r{rev}-long-title-1440')
  detail=p.locator('.detail-cover').evaluate("""e=>({class:e.className,width:e.getBoundingClientRect().width,titleFont:getComputedStyle(e.querySelector('h1')).fontSize,titleHeight:e.querySelector('h1').getBoundingClientRect().height,illustrationWidth:e.querySelector('.coffee-art').getBoundingClientRect().width,metadataFont:getComputedStyle(e.querySelector('.detail-meta')).fontSize,title:e.querySelector('h1').innerText})""")
  observations.append({'application':'A','revision':rev,'desktop':detail})
  p.get_by_label('編輯這杯',exact=True).click()
  title='巴拿馬翡翠莊園・藝伎自然日曬 2026 微批次'
  p.locator('[name="bean"]').fill(title)
  p.locator('#noteDialog button[type="submit"]').click()
  p.reload(wait_until='networkidle')
  check(f'A R{rev} edited long name persists',p.locator('.detail-title').inner_text()==title)
  for width,height in [(390,640),(320,568),(390,400)]:
   p.set_viewport_size({'width':width,'height':height});p.reload(wait_until='networkidle')
   shot(p,f'A-r{rev}-{width}x{height}-100')
   check(f'A R{rev} {width}x{height} normal fits',p.evaluate('document.documentElement.scrollWidth<=innerWidth'))
   big(p);shot(p,f'A-r{rev}-{width}x{height}-200')
   check(f'A R{rev} {width}x{height} doubled text fits',p.evaluate('document.documentElement.scrollWidth<=innerWidth'),p.locator('.detail-title').evaluate('e=>getComputedStyle(e).fontSize'))
  check(f'A R{rev} no page errors',not errors,errors);c.close()
  c=browser.new_context(viewport={'width':1440,'height':900},accept_downloads=True)
  p=c.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto(f'{origin}/existing-product/refinement-{rev}/app/',wait_until='networkidle')
  shot(p,f'B-r{rev}-first-1440')
  initial=p.locator('[data-id]').evaluate_all('es=>es.map(e=>e.dataset.id)')
  observations.append({'application':'B','revision':rev,'initialOrder':initial})
  if rev==5:check('B R5 blocked work comes first',initial[:3]==['REL-107','REL-105','REL-103'])
  p.locator('[data-filter="blocked"]').click()
  p.locator('[data-owner-id="REL-107"]').select_option('Mina')
  p.reload(wait_until='networkidle')
  check(f'B R{rev} owner reload',p.locator('[data-owner-id="REL-107"]').input_value()=='Mina')
  with p.expect_download() as d:p.locator('#export').click()
  path=out/f'B-r{rev}-filtered.csv';d.value.save_as(str(path))
  rows=list(csv.reader(path.open()))
  check(f'B R{rev} filtered contract 3 records, 6 fields',len(rows)==4 and len(rows[0])==6,rows[0])
  check(f'B R{rev} CSV keeps saved owner',next(x for x in rows[1:] if x[0]=='REL-107')[3]=='Mina')
  p.locator('#export-options summary').click()
  with p.expect_download() as d:p.locator('#export-original').click()
  path=out/f'B-r{rev}-original.csv';d.value.save_as(str(path))
  rows=list(csv.reader(path.open()))
  check(f'B R{rev} original contract 8 records, 5 fields',len(rows)==9 and len(rows[0])==5,rows[0])
  check(f'B R{rev} original export order retained',[x[0] for x in rows[1:]]==['REL-108','REL-107','REL-106','REL-105','REL-104','REL-103','REL-102','REL-101'])
  p.set_viewport_size({'width':390,'height':640});shot(p,f'B-r{rev}-export-390')
  note=p.locator('#notification').evaluate("""e=>({text:e.innerText,height:e.getBoundingClientRect().height,closeTop:e.querySelector('#dismiss').getBoundingClientRect().top,messageTop:e.querySelector('span').getBoundingClientRect().top})""")
  observations.append({'application':'B','revision':rev,'exportNotice':note})
  if rev==5:
   p.locator('#notification').wait_for(state='hidden',timeout=6500)
   check('B R5 routine export status clears',True)
  p.set_viewport_size({'width':1440,'height':900})
  p.locator('#search').fill('Billing');p.locator('[data-id="REL-107"]').click();shot(p,f'B-r{rev}-one-result-1440')
  detail=p.locator('.workspace').evaluate("""e=>({width:e.getBoundingClientRect().width,detailWidth:e.querySelector('.detail').getBoundingClientRect().width,queueVisible:getComputedStyle(e.querySelector('.queue-pane')).display!=='none'})""")
  observations.append({'application':'B','revision':rev,'selectedOneResult':detail})
  if rev==5:check('B R5 one result uses one bounded surface',detail['width']<=660 and not detail['queueVisible'])
  p.keyboard.press('Escape');p.locator('#search').fill('');p.locator('[data-filter="active"]').click()
  for width,height in [(390,640),(320,568),(390,400)]:
   p.set_viewport_size({'width':width,'height':height});p.reload(wait_until='networkidle')
   shot(p,f'B-r{rev}-{width}x{height}-100');check(f'B R{rev} {width}x{height} normal fits',p.evaluate('document.documentElement.scrollWidth<=innerWidth'))
   big(p);shot(p,f'B-r{rev}-{width}x{height}-200');check(f'B R{rev} {width}x{height} doubled text fits',p.evaluate('document.documentElement.scrollWidth<=innerWidth'))
  check(f'B R{rev} no page errors',not errors,errors);c.close()
 browser.close()
report={'observedAt':datetime.now(timezone.utc).isoformat(),'observations':observations,'checks':checks,'passed':sum(x['passed'] for x in checks),'total':len(checks)}
(out/'verification.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(report,ensure_ascii=False,indent=2))
raise SystemExit(0 if all(x['passed'] for x in checks) else 1)
