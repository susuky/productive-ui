#!/usr/bin/env python3
from pathlib import Path
worker=Path('/home/nvidia/ping/productive-ui/docs/reviews/v08/atlas-experience-51/atlas-worker-ready.py').read_text()
exec(worker[:worker.index("print(json.dumps({'ready'")],globals())
checks={}
css="""@container nutrition (inline-size < 21rem) {
.nutrition-page .nutrition-stat-grid { grid-template-columns:repeat(auto-fit,minmax(min(100%,7em),1fr)); }
.nutrition-page .nutrition-stat strong { flex-wrap:wrap; }
}"""
def geometry():
 return page.evaluate("""()=>({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,overflow:[...document.querySelectorAll('body *')].filter(e=>e instanceof HTMLElement&&e.offsetWidth&&getComputedStyle(e).visibility!=='hidden'&&e.getBoundingClientRect().right>innerWidth+1).map(e=>({tag:e.tagName,classes:e.className,label:e.getAttribute('aria-label'),text:e.childElementCount?null:e.textContent,rect:e.getBoundingClientRect().toJSON(),font:getComputedStyle(e).fontSize,display:getComputedStyle(e).display})),macros:[...document.querySelectorAll('.nutrition-stat')].map(e=>({text:e.innerText,rect:e.getBoundingClientRect().toJSON()}))})""")
try:
 checks['runtime']=atlas_runtime('runtime-matched',21952)
 launch('profile-matched',21952,{'width':320,'height':640})
 page.goto('http://127.0.0.1:21952/#/nutrition?date=2026-12-06',wait_until='networkidle')
 save_json('narrow2x-pre-refinement-text.json',page.evaluate(enlarge_js))
 checks['initial']=geometry()
 page.locator('.nutrition-stat-grid').scroll_into_view_if_needed();snap('narrow2x-pre-refinement-summary')
 page.evaluate(restore_js);style=page.add_style_tag(content=css)
 save_json('narrow2x-proposed-grid-text.json',page.evaluate(enlarge_js))
 checks['proposal']=geometry()
 page.locator('.nutrition-stat-grid').scroll_into_view_if_needed();snap('narrow2x-proposed-grid-summary')
 checks['passed']=checks['proposal']['scrollWidth']<=320
except Exception as e:
 checks['passed']=False;checks['error']=str(e);checks['traceback']=traceback.format_exc()
finally:
 save_json('phase4-diagnose-results.json',checks)
 if ctx is not None:ctx.close()
 for proc,log in owned_runtime:
  proc.terminate();proc.wait(timeout=30);log.close()
 pw.stop()
 print(json.dumps({'passed':checks.get('passed'),'error':checks.get('error'),'initialWidth':checks.get('initial',{}).get('scrollWidth'),'proposalWidth':checks.get('proposal',{}).get('scrollWidth')},ensure_ascii=False),flush=True)
