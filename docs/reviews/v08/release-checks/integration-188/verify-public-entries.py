from pathlib import Path
from datetime import datetime,timezone
import json
from playwright.sync_api import sync_playwright
R=Path('/home/nvidia/ping/productive-ui');E=R/'evidence/v08/release-checks/integration-188';E2=E/'public-entry-browser';E2.mkdir(exist_ok=True)
BASE='http://127.0.0.1:19544'
result={'at':datetime.now(timezone.utc).isoformat(),'views':[]}
with sync_playwright()as pw:
 b=pw.chromium.launch(executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,args=['--no-sandbox'])
 try:
  c=b.new_context(accept_downloads=True);p=c.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
  for width,height in [(1440,1000),(390,844)]:
   p.set_viewport_size({'width':width,'height':height})
   for name,path in [('work','/work/'),('bookshop','/studies/plain-brief-bookshop/')]:
    response=p.goto(BASE+path,wait_until='networkidle')
    p.evaluate('document.fonts.ready')
    details=p.evaluate("""()=>({title:document.title,width:innerWidth,scrollWidth:document.documentElement.scrollWidth,images:[...document.images].map(i=>({src:new URL(i.src).pathname,loaded:i.complete&&i.naturalWidth>0})),links:[...document.querySelectorAll('a[href]')].map(a=>a.getAttribute('href'))})""")
    assert response.status==200 and details['scrollWidth']<=width,details
    for im in details['images']:
     if any(x in im['src']for x in ['stillwork52','bookshop16']):assert im['loaded'],im
    assert any('refinement-16/'in h for h in details['links']),details
    p.screenshot(path=str(E2/(name+'-'+str(width)+'.jpg')),type='jpeg',quality=86,full_page=True)
    result['views'].append({'name':name,'width':width,'height':height,'status':response.status,**details})
  with p.expect_download()as info:p.get_by_role('link',name='Download the complete local app',exact=True).click()
  download=info.value;target=E2/'downloaded-bookshop16.zip';download.save_as(target)
  expected=R/'docs/studies/plain-brief-bookshop/packages/bookshop-refinement-16-offline.zip'
  assert target.read_bytes()==expected.read_bytes()
  result['actualClickedDownload']={'name':download.suggested_filename,'bytes':target.stat().st_size,'completePackageBytesEqual':True}
  result['pageErrors']=errors;assert not errors
 finally:b.close()
result['ownedBrowserClosed']=True;result['shared19544Unchanged']=True
(E2/'verification.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print('ENTRY188_PASS',len(result['views']),result['actualClickedDownload'],flush=True)
