import json,re,shutil,subprocess
from datetime import datetime,timezone
repo=Path('/home/nvidia/ping/productive-ui')
repair_out=repo/'docs/reviews/v08/release-checks/ordinary-16-repairs'
repair_out.mkdir(parents=True,exist_ok=True)
fixture_dir=repo/'evidence/v08/ordinary-and-pottery-cold-16'
repair_results=[]
def double_text(page):
 return page.evaluate("""() => {let v=[...document.querySelectorAll('*')].map(e=>[e,parseFloat(getComputedStyle(e).fontSize)]);for(let [e,n] of v)if(Number.isFinite(n))e.style.setProperty('font-size',(n*2)+'px','important');return v.length}""")
def capture_note(page):
 return page.locator('#modal textarea[name=note]').evaluate("""e=>{let r=e.getBoundingClientRect(),b=e.closest('.modal-body').getBoundingClientRect();let top=Math.max(0,r.top,b.top),bottom=Math.min(innerHeight,r.bottom,b.bottom);let hits=0;for(let y=1;y<=5;y++)for(let x=1;x<=5;x++){let el=document.elementFromPoint(r.left+r.width*x/6,r.top+r.height*y/6);if(el===e||e.contains(el))hits++}return {height:r.height,visibleHeight:Math.max(0,bottom-top),font:getComputedStyle(e).fontSize,bodyHeight:b.height,hits,overflow:document.documentElement.scrollWidth-innerWidth}}""")
def fresh_page(width=1440,height=900):
 ctx=pui_browser.new_context(viewport={'width':width,'height':height},accept_downloads=True)
 return ctx,ctx.new_page()
def settled(page):
 page.evaluate('document.fonts.ready');page.wait_for_timeout(180)
(repair_out/'helpers.py').write_text(pui_job['code'])
print('REPAIR_HELPERS_READY',flush=True)
