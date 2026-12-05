from pathlib import Path
from playwright.sync_api import sync_playwright
from urllib.parse import urljoin, urlparse, unquote
import json, datetime, re

ROOT=Path.cwd()
OUT=ROOT/'docs/reviews/v08/release-checks/mature-public-17'
(OUT/'screens').mkdir(exist_ok=True);(OUT/'downloads').mkdir(exist_ok=True)
PAGES={'squoosh':'http://127.0.0.1:5840/studies/squoosh/','diagram':'http://127.0.0.1:5840/studies/editable-diagram/'}
RESULT={'started_at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'pages':{},'urls':[],'downloads':[],'page_errors':[],'console_errors':[]}
DOUBLE="""() => {const rows=[...document.querySelectorAll('*')].map(el=>({el,size:parseFloat(getComputedStyle(el).fontSize)}));const before={html:getComputedStyle(document.documentElement).fontSize,body:getComputedStyle(document.body).fontSize,h1:getComputedStyle(document.querySelector('h1')).fontSize};rows.forEach(({el,size})=>{if(Number.isFinite(size))el.style.setProperty('font-size',(size*2)+'px','important')});return {method:'Snapshot every current computed font size before mutation, including html; apply original absolute px × 2. Page zoom unchanged.',before,after:{html:getComputedStyle(document.documentElement).fontSize,body:getComputedStyle(document.body).fontSize,h1:getComputedStyle(document.querySelector('h1')).fontSize},devicePixelRatio:devicePixelRatio};}"""
METRICS="""() => ({viewport:{width:innerWidth,height:innerHeight},overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth,images:[...document.images].map(i=>({src:i.getAttribute('src'),complete:i.complete,naturalWidth:i.naturalWidth,naturalHeight:i.naturalHeight})),outside:[...document.querySelectorAll('h1,h2,h3,p,table,a,select,button')].filter(el=>{const r=el.getBoundingClientRect();return r.width&&getComputedStyle(el).visibility!=='hidden'&&!(el.classList.contains('sr-only')&&getComputedStyle(el).clipPath==='inset(50%)')&&(r.right>innerWidth+.5||r.left<-.5)}).slice(0,30).map(el=>({tag:el.tagName,text:el.textContent.trim().slice(0,80),bounds:{x:el.getBoundingClientRect().x,width:el.getBoundingClientRect().width,right:el.getBoundingClientRect().right}}))})"""
async_images="""async()=>{return Promise.all([...document.images].map(async i=>{i.loading='eager';try{await i.decode();return {src:i.src,loaded:i.naturalWidth>0}}catch(e){return {src:i.src,loaded:false,error:String(e)}}}))}"""

with sync_playwright() as p:
 browser=p.chromium.launch(headless=True)
 try:
  context=browser.new_context(viewport={'width':1440,'height':900},device_scale_factor=1,accept_downloads=True)
  page=context.new_page();page.set_default_timeout(10000)
  page.on('pageerror',lambda e:RESULT['page_errors'].append(str(e)))
  page.on('console',lambda e:RESULT['console_errors'].append(e.text) if e.type=='error' else None)
  all_urls=set()
  for name,url in PAGES.items():
   cases=[]
   for width,height in [(1440,900),(390,844),(320,568)]:
    page.set_viewport_size({'width':width,'height':height});response=page.goto(url)
    page.evaluate('document.fonts.ready')
    images=page.evaluate(async_images)
    for a in page.locator('[href],[src]').evaluate_all("(els)=>els.map(e=>e.getAttribute('href')||e.getAttribute('src'))"):
     if a and not a.startswith(('data:','mailto:','javascript:','#')):all_urls.add(urljoin(url,a))
    case={'viewport':[width,height],'http_status':response.status,'normal':page.evaluate(METRICS),'image_decoding':images}
    page.screenshot(path=str(OUT/'screens'/f'{name}-{width}-normal.png'),animations='disabled')
    case['enlargement']=page.evaluate(DOUBLE)
    page.screenshot(path=str(OUT/'screens'/f'{name}-{width}-text200.png'),animations='disabled')
    case['text200']=page.evaluate(METRICS)
    if name=='squoosh':
     page.locator('#study-viewport').scroll_into_view_if_needed()
     page.locator('#study-viewport').select_option('short-200')
     page.get_by_role('button',name='Before',exact=True).click()
     before_caption=page.locator('#capture').inner_text()
     before_image=page.locator('#study-image').get_attribute('src')
     page.get_by_role('button',name='After',exact=True).click()
     page.locator('#study-image').evaluate('(i)=>i.decode()')
     case['historical_control']={'before_caption':before_caption,'before_image':before_image,'after_caption':page.locator('#capture').inner_text(),'after_image':page.locator('#study-image').get_attribute('src'),'select_font':page.locator('#study-viewport').evaluate('(e)=>getComputedStyle(e).fontSize'),'select_bounds':page.locator('#study-viewport').bounding_box()}
     page.locator('.study-controls').screenshot(path=str(OUT/'screens'/f'squoosh-{width}-text200-comparison-controls.png'),animations='disabled')
    else:
     page.get_by_text('Refinement 2 native editing evidence',exact=True).click()
     page.locator('.previous-native img').first.evaluate('(i)=>i.decode()')
     case['history_disclosure_open']=page.locator('.previous-native').get_attribute('open') is not None
    cases.append(case)
    print(name,width,'overflow',case['normal']['overflow'],case['text200']['overflow'],'outside',len(case['text200']['outside']),flush=True)
   RESULT['pages'][name]=cases

  # Current public downloads and maintained older controls are exercised once.
  page.set_viewport_size({'width':1440,'height':900});page.goto(PAGES['diagram'])
  for label,filename in [('Excalidraw','diagram-current.excalidraw'),('SVG','diagram-current.svg'),('Saved editable file','diagram-native-edited.excalidraw')]:
   with page.expect_download() as event:page.get_by_role('link',name=label,exact=True).click()
   target=OUT/'downloads'/filename;event.value.save_as(str(target))
   detail={'label':label,'file':str(target.relative_to(OUT)),'bytes':target.stat().st_size}
   if target.suffix=='.excalidraw':
    scene=json.loads(target.read_text());detail['elements']=len(scene['elements']);detail['contains_pdf_extractor']=any(e.get('text')=='PDF extractor' for e in scene['elements'])
   RESULT['downloads'].append(detail)
  page.goto(PAGES['squoosh'])
  with page.expect_download() as event:page.get_by_role('link',name='Download the cumulative iteration 11 patch',exact=False).click()
  target=OUT/'downloads/squoosh-upstream-to-11.patch';event.value.save_as(str(target))
  RESULT['downloads'].append({'label':'Cumulative iteration 11 patch','file':str(target.relative_to(OUT)),'bytes':target.stat().st_size})
  page.locator('#current-text-title').scroll_into_view_if_needed()
  page.screenshot(path=str(OUT/'screens/squoosh-current-proof.png'),animations='disabled')
  page.goto(PAGES['diagram']);page.locator('.native-pair').first.scroll_into_view_if_needed()
  page.screenshot(path=str(OUT/'screens/diagram-current-native-proof.png'),animations='disabled')

  # Fetch only URLs exposed by these two public pages; map same-repository source links locally.
  for url in sorted(all_urls):
   parsed=urlparse(url)
   if parsed.netloc=='127.0.0.1:5840':
    response=context.request.get(url.split('#')[0]);RESULT['urls'].append({'url':url,'method':'local HTTP GET','status':response.status})
   elif parsed.netloc=='github.com' and parsed.path.startswith('/susuky/productive-ui/'):
    match=re.match(r'/susuky/productive-ui/(?:blob|tree)/main/(.*)',parsed.path)
    if match:
     path=ROOT/unquote(match.group(1));RESULT['urls'].append({'url':url,'method':'same-repository target exists before publication','exists':path.exists(),'path':str(path.relative_to(ROOT))})
   elif parsed.netloc=='susuky.github.io' and parsed.path.startswith('/productive-ui/'):
    path=ROOT/'docs'/parsed.path.removeprefix('/productive-ui/')
    RESULT['urls'].append({'url':url,'method':'published canonical maps to local artifact','exists':path.exists()})
  RESULT['status']='passed' if not RESULT['page_errors'] and not RESULT['console_errors'] and all(c[k]['overflow']==0 and not c[k]['outside'] for cases in RESULT['pages'].values() for c in cases for k in ['normal','text200']) and all(i['loaded'] for cases in RESULT['pages'].values() for c in cases for i in c['image_decoding']) and all(x.get('status',200)<400 and x.get('exists',True) for x in RESULT['urls']) else 'needs-refinement'
 finally:
  browser.close()
RESULT['finished_at']=datetime.datetime.now(datetime.timezone.utc).isoformat()
(OUT/'verification.json').write_text(json.dumps(RESULT,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'status':RESULT['status'],'url_count':len(RESULT['urls']),'failed_urls':[x for x in RESULT['urls'] if x.get('status',200)>=400 or not x.get('exists',True)],'page_errors':RESULT['page_errors'],'console_errors':RESULT['console_errors'],'downloads':RESULT['downloads']},ensure_ascii=False),flush=True)
