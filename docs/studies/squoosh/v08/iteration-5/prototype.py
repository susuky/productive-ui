from pathlib import Path
import json
from playwright.sync_api import sync_playwright
out=Path('docs/studies/squoosh/v08/iteration-5');records=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome',headless=True)
 try:
  ctx=b.new_context(viewport={'width':390,'height':640},service_workers='block',reduced_motion='reduce')
  p=ctx.new_page();p.set_default_timeout(10000);p.goto('http://127.0.0.1:5914/')
  p.get_by_role('button',name='Large photo',exact=False).click()
  p.wait_for_function("[...document.querySelectorAll('a[download]')].filter(e=>e.href.startsWith('blob:')).length===2",timeout=90000)
  snack=p.locator('snack-bar button').first
  if snack.is_visible():snack.click()
  p.get_by_role('button',name='MozJPEG settings',exact=True).click()
  panel=p.locator('multi-panel > :nth-child(4)')
  panel.get_by_role('button',name='Edit image',exact=False).click()
  panel.locator('input[name="resize.enable"]').focus()
  panel.locator('input[name="resize.enable"]').press('Space')
  p.wait_for_timeout(650)
  for w,h in [(390,400),(320,360)]:
   p.set_viewport_size({'width':w,'height':h});p.wait_for_timeout(500)
   for variant in ['before','small-preview','reserved-form']:
    p.evaluate("""variant=>{let e=document.querySelector('[data-fit-panel]').parentElement;e.style.gridTemplateRows=variant==='small-preview'?'max-content minmax(clamp(40px, calc(100vh - 320px), 80px), 1fr) minmax(0, max-content)':variant==='reserved-form'?'max-content minmax(40px, 1fr) minmax(218px, max-content)':'';}""",variant)
    p.wait_for_timeout(500)
    rows=[]
    for name in ['width','height']:
     field=panel.locator('input[name='+name+']');field.scroll_into_view_if_needed();field.focus();p.wait_for_timeout(100)
     d=field.evaluate("""e=>{const r=e.getBoundingClientRect(),h=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);const a=[];for(let p=e.parentElement;p;p=p.parentElement){if(p.scrollHeight>p.clientHeight+1)a.push({tag:p.tagName,client:p.clientHeight,scroll:p.scrollHeight,top:p.scrollTop,overflow:getComputedStyle(p).overflowY})}return {name:e.name,rect:r.toJSON(),reachable:!!h&&(h===e||e.contains(h)),ancestors:a}}""");rows.append(d)
    p.screenshot(path=str(out/(variant+'-'+str(w)+'x'+str(h)+'.png')))
    d={'viewport':[w,h],'variant':variant,'fields':rows,'layout':p.evaluate("""()=>({preview:document.querySelector('two-up').getBoundingClientRect().toJSON(),panels:[...document.querySelectorAll('multi-panel > *')].map(e=>({rect:e.getBoundingClientRect().toJSON(),scroll:e.scrollHeight,client:e.clientHeight,top:e.scrollTop})),overflow:document.documentElement.scrollWidth-innerWidth})""")};records.append(d);print(w,h,variant,[(x['name'],x['reachable'],round(x['rect']['y'])) for x in rows],flush=True)
   p.evaluate("document.querySelector('[data-fit-panel]').parentElement.style.gridTemplateRows=''")
  ctx.close()
 finally:b.close()
(out/'prototype-results.json').write_text(json.dumps(records,indent=2)+'\n')
