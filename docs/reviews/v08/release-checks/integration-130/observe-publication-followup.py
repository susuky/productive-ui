from pathlib import Path
from datetime import datetime,timezone
import json
from playwright.sync_api import sync_playwright
R=Path('/home/nvidia/ping/productive-ui');E=R/'evidence/v08/release-checks/integration-130';base='http://127.0.0.1:19544'
records=[]
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,args=['--no-sandbox'])
 try:
  for width,height in [(1440,960),(390,844)]:
   context=browser.new_context(viewport=dict(width=width,height=height));page=context.new_page();errors=[];page.on('pageerror',lambda error:errors.append(str(error)))
   for name,path in [('work','/work/'),('bookshop-case','/studies/plain-brief-bookshop/'),('comparison','/compare/')]:
    response=page.goto(base+path,wait_until='networkidle');assert response.status==200
    item=dict(name=name,url=page.url,width=width,height=height,status=response.status)
    if name=='work':
     anchor=page.locator('a[href="../studies/plain-brief-bookshop/refinement-9/"]');assert anchor.count()==1
     anchor.scroll_into_view_if_needed()
     item['currentBookshopLink']=anchor.get_attribute('href')
     item['imageBeforeLoadWait']=anchor.locator('img').evaluate('(img)=>({complete:img.complete,width:img.naturalWidth,height:img.naturalHeight})')
     page.wait_for_function('(img)=>img.complete && img.naturalWidth>0',arg=anchor.locator('img').element_handle(),timeout=10000)
     item['image']=anchor.locator('img').evaluate('(img)=>({src:img.getAttribute("src"),complete:img.complete,width:img.naturalWidth,height:img.naturalHeight})')
     assert item['image']['complete'] and item['image']['width']==1440 and item['image']['height']==960
    elif name=='bookshop-case':
     item['currentLinks']=page.locator('a[href="refinement-9/"]').count();assert item['currentLinks']==2
     item['package']=page.locator('a[href="packages/bookshop-refinement-9-offline.zip"]').get_attribute('href');assert item['package']
     assert '94/100' in page.locator('body').inner_text()
     if width==1440:
      result=page.request.get(base+path+item['package']);item['zipStatus']=result.status;item['zipBytes']=len(result.body())
      assert result.status==200 and result.body()==(R/'docs/studies/plain-brief-bookshop/packages/bookshop-refinement-9-offline.zip').read_bytes()
    else:
     table=page.locator('table').filter(has_text='Stillwork46');assert table.count()==1
     rows=table.locator('tbody tr').all_inner_texts();item['reviewRows']=rows
     for product,score,judgment in [('Stillwork46','98/100','Daily and world-class Yes'),('頁邊 bookshop9','94/100','Daily Yes; world-class No'),('MANRI12','98/100','Daily and world-class Yes')]:
      row=next(row for row in rows if product in row);assert score in row and judgment in row
    item['bounds']=page.evaluate('({viewport:innerWidth,document:document.documentElement.scrollWidth})')
    assert item['bounds']['document']<=item['bounds']['viewport']
    item['pageErrors']=list(errors);assert not errors
    page.screenshot(path=str(E/f'publication-{name}-{width}.jpg'),type='jpeg',quality=76,full_page=False);records.append(item)
   context.close()
 finally:browser.close()
(E/'publication-browser.json').write_text(json.dumps(dict(at=datetime.now(timezone.utc).isoformat(),passed=True,records=records,allOwnedBrowsersClosed=True,observationCorrection='Wait for the original lazy image to finish loading after native scrolling.'),ensure_ascii=False,indent=2)+'\n')
print(json.dumps(dict(passed=True,states=len(records),allOwnedBrowsersClosed=True)))
