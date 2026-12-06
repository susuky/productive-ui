from pathlib import Path
from datetime import datetime,timezone
import json,difflib
from playwright.sync_api import sync_playwright
R=Path('/home/nvidia/ping/productive-ui');E=R/'evidence/v08/release-checks/integration-91/margin-clipping';E.mkdir(parents=True,exist_ok=True)
D=R/'docs/reviews/v08/release-checks/integration-91';P=R/'docs/studies/margin/v08.css'
before=P.read_text();addition='\n/* Keep the rotated cover controls entirely inside the compact phone shelf. */\n@media(max-width:760px){.hero-art{height:134px}}\n@media(max-width:350px){.hero-art{height:126px}}\n'
if before.endswith(addition):before=before[:-len(addition)]
assert addition not in before
rows=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,args=['--no-sandbox'])
 try:
  p=b.new_page()
  for phase in ['before','after']:
   if phase=='before':P.write_text(before)
   p.close();p=b.new_page()
   if phase=='after':
    P.write_text(before+addition)
    (D/'margin-clip.patch').write_text(''.join(difflib.unified_diff(before.splitlines(True),P.read_text().splitlines(True),fromfile='a/docs/studies/margin/v08.css',tofile='b/docs/studies/margin/v08.css')))
   for width in [375,320]:
    p.set_viewport_size({'width':width,'height':812 if width==375 else 640});p.goto('http://127.0.0.1:19544/studies/margin/',wait_until='networkidle');p.evaluate('()=>document.fonts.ready')
    measure=p.evaluate("""()=>{
const box=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,right:r.right,bottom:r.bottom,width:r.width,height:r.height}};
const parent=document.querySelector('.hero-art'),clip=box(parent);
return {clip,controls:[...parent.querySelectorAll('button')].map(e=>{const r=box(e);return {name:e.getAttribute('aria-label'),box:r,clippedHeight:Math.max(0,clip.y-r.y)+Math.max(0,r.bottom-clip.bottom),clippedWidth:Math.max(0,clip.x-r.x)+Math.max(0,r.right-clip.right)}})};
}""")
    p.screenshot(path=str(E/(phase+'-'+str(width)+'.png')));row={'phase':phase,'viewport':p.viewport_size,**measure};rows.append(row)
    if phase=='after':
     assert all(x['clippedHeight']<.5 and x['clippedWidth']<.5 for x in measure['controls']),measure
     p.locator('.hero-art').get_by_role('button',name='Explore The Shape of a Quiet Day',exact=True).click();p.get_by_role('dialog').wait_for()
     assert 'The Shape of a Quiet Day' in p.get_by_role('dialog').inner_text();row['native_cover_opens_complete_detail']=True
 finally:b.close()
(E/'comparison.json').write_text(json.dumps({'at':datetime.now(timezone.utc).isoformat(),'passed':True,'rows':rows},indent=2)+'\n')
print('MARGIN_PHONE_CLIP_PASS',flush=True)
