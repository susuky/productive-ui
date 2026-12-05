from pathlib import Path
from playwright.sync_api import sync_playwright
from datetime import datetime,timezone
import json
r=Path('/home/nvidia/ping/productive-ui');out=r/'docs/studies/current-input/refinement-5-evidence/c-text/final';out.mkdir(parents=True,exist_ok=True)
result={'observedAt':datetime.now(timezone.utc).isoformat(),'runs':[]}
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome',headless=True)
 for revision in [4,5]:
  for width,height in [(1440,900),(390,640),(320,568),(390,400)]:
   for scale in [1,2]:
    c=b.new_context(viewport={'width':width,'height':height});p=c.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto(f'http://127.0.0.1:5840/studies/current-input/continuation/refinement-{revision}/app/',wait_until='networkidle')
    if scale==2:p.evaluate("""()=>{const all=[...document.querySelectorAll('*')].map(e=>[e,getComputedStyle(e).fontSize]);for(const[e,s]of all)e.style.fontSize=parseFloat(s)*2+'px'}""")
    item=p.locator('#save-status').evaluate("""e=>({text:e.innerText,parentFont:getComputedStyle(e).fontSize,pseudoFont:getComputedStyle(e,'::before').fontSize,shortFont:e.querySelector('.save-short')?getComputedStyle(e.querySelector('.save-short')).fontSize:null,venueFont:getComputedStyle(document.querySelector('.context-strip p')).fontSize,documentWidth:document.documentElement.scrollWidth,viewportWidth:innerWidth})""")
    item.update({'revision':revision,'viewport':{'width':width,'height':height},'textScale':scale})
    p.screenshot(path=str(out/f'r{revision}-{width}x{height}-text{scale*100}.png'))
    if revision==5:
     assert item['documentWidth']<=width,item
     assert item['parentFont']==str(14*scale)+'px',item
     if width==390 and height==640 and scale==2:
      note=p.locator('[data-note-edit]').first
      if not note.is_visible():p.locator('[data-notes="'+note.get_attribute('data-note-edit')+'"]').click()
      note.click();p.locator('#note-text').fill('Ivy Patel: keep the loose switch and both washers in the labelled blue tray until the replacement cable arrives.')
      p.locator('#close-note').click()
      item['draftAfterInput']=p.locator('#save-status').evaluate("""e=>({text:e.innerText,state:e.dataset.state,font:getComputedStyle(e.querySelector('.save-short')).fontSize})""")
      assert item['draftAfterInput']['state']=='draft' and item['draftAfterInput']['font']=='28px',item
      p.reload(wait_until='networkidle');item['draftAfterReload']=p.locator('#save-status').inner_text()
      assert 'draft' in item['draftAfterReload'],item
      p.screenshot(path=str(out/'r5-draft-return-390.png'))
    item['pageErrors']=errors;assert not errors
    result['runs'].append(item);c.close()
 b.close()
result['passed']=True;(out/'verification.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n');print(json.dumps(result,ensure_ascii=False,indent=2))
