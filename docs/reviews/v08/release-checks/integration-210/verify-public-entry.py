from pathlib import Path
from datetime import datetime,timezone
from urllib.parse import urljoin
import json,subprocess,socket,time,traceback
from playwright.sync_api import sync_playwright
R=Path('/home/nvidia/ping/productive-ui');E=R/'evidence/v08/release-checks/integration-210/public-browser';E.mkdir(parents=True,exist_ok=False)
PORT=24531;ROOT=f'http://127.0.0.1:{PORT}/';result={'at':datetime.now(timezone.utc).isoformat(),'complete':False};server=None
def dump(p,x):p.write_text(json.dumps(x,ensure_ascii=False,indent=2)+'\n')
try:
 with socket.socket()as s:assert s.connect_ex(('127.0.0.1',PORT))!=0
 with(E/'server.log').open('w')as log:server=subprocess.Popen(['python3','-m','http.server',str(PORT),'--bind','127.0.0.1','--directory',str(R/'docs')],stdout=log,stderr=subprocess.STDOUT)
 for _ in range(50):
  with socket.socket()as s:
   if s.connect_ex(('127.0.0.1',PORT))==0:break
  time.sleep(.1)
 with sync_playwright()as pw:
  browser=pw.chromium.launch(executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,args=['--no-sandbox'])
  try:
   context=browser.new_context(viewport={'width':1440,'height':1000});page=context.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.goto(ROOT+'work/',wait_until='networkidle')
   cards=page.locator('.work-card');assert cards.count()==12
   structured=page.locator('script[type="application/ld+json"]').text_content();data=json.loads(structured);assert len(data['mainEntity']['itemListElement'])==12
   for card in cards.all():card.scroll_into_view_if_needed()
   page.wait_for_function("[...document.querySelectorAll('.work-card img')].every(i=>i.complete&&i.naturalWidth>0)");page.evaluate('document.fonts.ready');page.evaluate('window.scrollTo(0,0)')
   old=R/'docs/work/preview.jpg';copy=E/'previous-gallery-preview.jpg';assert old.is_file()and not copy.exists();copy.write_bytes(old.read_bytes())
   page.screenshot(path=str(old),type='jpeg',quality=86,full_page=True);(E/'gallery-rendered.html').write_text(page.content())
   result['cards']=page.locator('.work-card>a').evaluate_all("(els)=>els.map(e=>({href:e.getAttribute('href'),title:e.querySelector('h2').textContent,image:e.querySelector('img').getAttribute('src')}))")
   responses=[]
   for card in result['cards']:
    url=urljoin(ROOT+'work/',card['href']);response=context.request.get(url);responses.append({'url':url,'status':response.status});assert response.ok,url
   page.locator('#project-search').fill('frame');assert page.locator('.work-card:visible').count()==1;assert 'Frame Studio'in page.locator('.work-card:visible h2').inner_text()
   page.locator('#project-search').fill('');page.get_by_role('button',name='Workspaces',exact=True).click();expected=page.locator('.work-card[data-category="workspaces"]').count();assert page.locator('.work-card:visible').count()==expected
   page.get_by_role('button',name='All 12',exact=True).click();assert page.locator('.work-card:visible').count()==12
   phone=[]
   for width in [390,320]:
    page.set_viewport_size({'width':width,'height':844});page.wait_for_timeout(100)
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    card=page.locator('.work-card').filter(has=page.get_by_role('heading',name='留白 Frame Studio'));card.scroll_into_view_if_needed();card.screenshot(path=str(E/f'frame-gallery-{width}.png'))
    phone.append({'width':width,'documentWidth':page.evaluate('document.documentElement.scrollWidth'),'frameCard':card.bounding_box()})
   zipurl=ROOT+'studies/plain-brief-bookshop/packages/bookshop-refinement-17-offline.zip';response=context.request.get(zipurl);raw=response.body();assert response.ok and raw==(R/'docs/studies/plain-brief-bookshop/packages/bookshop-refinement-17-offline.zip').read_bytes()
   result['bookPortable']={'url':zipurl,'status':response.status,'bytes':len(raw),'exactLocalPackage':True}
   page.set_viewport_size({'width':1440,'height':900});page.goto(ROOT+'studies/frame-studio/',wait_until='networkidle');page.get_by_role('heading',name='手上的作品',exact=False).wait_for();page.screenshot(path=str(E/'frame-canonical-1440.png'))
   result.update({'galleryCount':12,'structuredCount':12,'allGalleryImagesLoaded':True,'searchFrameCount':1,'workspaceFilterCount':expected,'phone':phone,'responses':responses,'frameEntryOperated':True,'pageErrors':errors});assert not errors
   context.close()
  finally:browser.close()
 result['complete']=True
except BaseException:
 result['failure']=traceback.format_exc();raise
finally:
 if server:
  server.terminate()
  try:server.wait(timeout=5)
  except subprocess.TimeoutExpired:server.kill();server.wait(timeout=5)
 result['finishedAt']=datetime.now(timezone.utc).isoformat();result['ownedServerExit']=None if server is None else server.poll();dump(E/'verification.json',result);print(json.dumps({'complete':result['complete'],'failure':result.get('failure'),'finishedAt':result['finishedAt']}))
