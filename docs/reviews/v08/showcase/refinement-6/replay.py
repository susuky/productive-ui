from pathlib import Path
import json,datetime
from playwright.sync_api import sync_playwright,expect
p=Path('/home/nvidia/ping/productive-ui');e=p/'docs/reviews/v08/showcase/refinement-6';dest=e/'after';dest.mkdir(exist_ok=True);rows=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome',headless=True)
 for w,h in [(1440,900),(390,640),(320,568)]:
  context=b.new_context(viewport={'width':w,'height':h},permissions=['clipboard-read','clipboard-write'])
  page=context.new_page();errors=[];page.on('pageerror',lambda err:errors.append(str(err)));page.goto('http://127.0.0.1:5840/',wait_until='networkidle');page.evaluate('document.fonts.ready')
  page.screenshot(path=str(dest/f'home-{w}.png'))
  metrics=page.evaluate('''() => ({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,installBottom:document.querySelector('.hero-install').getBoundingClientRect().bottom,headingHeight:document.querySelector('#real-products-title').getBoundingClientRect().height,installHeight:document.querySelector('.command-line').getBoundingClientRect().height,kicker:document.querySelector('.hero-kicker').textContent,firstRequest:document.querySelector('.install-foot').textContent})''')
  page.get_by_role('button',name='Copy installation command').focus();page.keyboard.press('Enter')
  expect(page.get_by_role('button',name='Copy installation command')).to_have_text('Copied')
  metrics['clipboard']=page.evaluate('navigator.clipboard.readText()')
  assert metrics['clipboard']=='npx skills add "susuky/productive-ui#skill" --skill productive-ui'
  tabs=[]
  for name in ['festival','stillwork','margin']:
   page.locator(f'.product-tabs button[data-product="{name}"]').click();page.locator('#stage-image').evaluate('(img)=>img.decode()')
   page.reload(wait_until='networkidle');page.locator('#stage-image').evaluate('(img)=>img.decode()')
   actual=page.locator('.product-stage').get_attribute('data-product');assert actual==name,(name,actual)
   tabs.append({'selected':name,'afterReload':actual,'url':page.url,'image':page.locator('#stage-image').get_attribute('src')})
  page.get_by_role('button',name='03 Stillwork').click();page.locator('#stage-image').evaluate('(img)=>img.decode()')
  page.screenshot(path=str(dest/f'stillwork-{w}.png'))
  metrics['stillworkImage']=page.locator('#stage-image').get_attribute('src')
  assert ('phone-detail' in metrics['stillworkImage'])==(w<=760)
  page.locator('#stage-link').click();page.wait_for_url('**/demo/**');page.go_back(wait_until='networkidle')
  assert page.locator('.product-stage').get_attribute('data-product')=='stillwork'
  page.get_by_role('button',name='01 Margin').click()
  page.locator('.real-products').scroll_into_view_if_needed();page.screenshot(path=str(dest/f'products-{w}.png'))
  assert metrics['scrollWidth']==w;assert not errors,errors
  rows.append({**metrics,'tabs':tabs,'returnsFromProduct':True,'pageErrors':errors});context.close()
 b.close()
for f in ['index.html','site.js','home.css']:(dest/(f+'.txt')).write_text((p/'docs'/f).read_text())
(dest/'results.json').write_text(json.dumps(rows,indent=2)+'\n')
before=json.loads((e/'before/results.json').read_text())
lines=['# Homepage: return to the selected work','','A fresh reviewer observed that the chosen hero returned to Margin after reload, the phone Stillwork preview was too small to inspect, and the lower product heading lost width to its secondary link. This follow-up addresses those actual states.','','The hero now keeps the selected work in the URL. Stillwork uses a real screenshot of its phone conversation and composer at phone widths; the full working inbox remains the link destination. The existing installation footnote carries a concrete first request. The all-studies link joins the existing product footer, leaving the heading its full width. MEND now opens the sixth delivered version.','','| Viewport | Retains selected work before / after | Lower heading height before / after | Install bottom before / after |','|---|---|---:|---:|']
for old,new in zip(before,rows):lines.append(f"| {new['width']} px | No / Yes | {old['headingHeight']:.2f} / {new['headingHeight']:.2f} px | {old['installBottom']:.2f} / {new['installBottom']:.2f} px |")
lines+=['','All three hero choices survive reload at each viewport. Following the Stillwork link and using browser Back restores that choice. The actual clipboard contains the complete branch-install command; zero page errors and horizontal overflow were observed. The installer keeps its existing three readable lines at the narrow width; the command and Copy action remain complete.','','[Before](before/results.json) · [After](after/results.json) · [Source patch](source.patch) · [Replay](replay.py) · [Initial probe](failed-probes.json)']
(e/'README.md').write_text('\n'.join(lines)+'\n')
r=json.loads((e/'registration.json').read_text());r['finished_at']=datetime.datetime.now(datetime.timezone.utc).isoformat();r['status']='implemented and verified';(e/'registration.json').write_text(json.dumps(r,indent=2)+'\n')
print(json.dumps(rows))
