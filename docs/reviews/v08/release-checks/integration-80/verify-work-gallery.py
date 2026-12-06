from pathlib import Path
import json, datetime
from playwright.sync_api import sync_playwright
R=Path('/home/nvidia/ping/productive-ui');E=R/'evidence/v08/release-checks/integration-80/work-gallery';E.mkdir(parents=True,exist_ok=True)
URL='http://127.0.0.1:19544/work/'
report={'at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'interactions':[],'matrix':[],'pageErrors':[]}
def save(): (E/'verification.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
def check(label,ok,detail=None):
 report['interactions'].append({'action':label,'passed':bool(ok),'detail':detail});save();assert ok,(label,detail)
def visible(p):return p.locator('.work-card:visible h2').all_text_contents()
double="""() => {
 const els=[...document.querySelectorAll('body *')].filter(e=>e instanceof HTMLElement && (['INPUT','TEXTAREA','SELECT','OPTION','BUTTON'].includes(e.tagName)||[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())));
 const original=els.map(e=>{const s=getComputedStyle(e);return {e,font:parseFloat(s.fontSize),line:parseFloat(s.lineHeight),appearance:s.appearance}});
 original.forEach(x=>{x.e.style.setProperty('font-size',x.font*2+'px','important');if(Number.isFinite(x.line))x.e.style.setProperty('line-height',x.line*2+'px','important')});
 return {root:getComputedStyle(document.documentElement).fontSize,zoom:getComputedStyle(document.documentElement).zoom,samples:original.map(x=>{const s=getComputedStyle(x.e);return {tag:x.e.tagName,id:x.e.id,beforeFont:x.font,afterFont:parseFloat(s.fontSize),beforeLine:Number.isFinite(x.line)?x.line:null,afterLine:parseFloat(s.lineHeight)||null,appearanceBefore:x.appearance,appearanceAfter:s.appearance}})};
}"""
with sync_playwright() as pw:
 b=pw.chromium.launch(headless=True,executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args=['--no-sandbox'])
 try:
  c=b.new_context(viewport={'width':1440,'height':960});p=c.new_page();p.on('pageerror',lambda e:report['pageErrors'].append(str(e)));p.goto(URL,wait_until='networkidle')
  check('all ten projects visible',len(visible(p))==10)
  links=p.locator('.work-card > a').evaluate_all('(els)=>els.map(e=>e.href)')
  status=[{'url':u,'status':p.request.get(u).status} for u in links];check('all project entry pages respond',all(x['status']==200 for x in status),status)
  p.get_by_role('button',name='Shops',exact=True).click();check('shop category',visible(p)==['Margin','頁邊'],visible(p))
  p.get_by_role('button',name='Creative',exact=True).click();check('creative category',len(visible(p))==2)
  p.go_back();check('browser back restores category',visible(p)==['Margin','頁邊'])
  p.get_by_role('button',name='All 10',exact=True).click();p.locator('#project-search').fill('慢日');check('Chinese project search',len(visible(p))==1 and '慢日' in visible(p)[0])
  p.locator('#project-search').fill('no-project-zz');check('empty search reset available',p.locator('#reset-projects').is_visible())
  p.locator('#reset-projects').click();check('reset returns all and preserves search focus',len(visible(p))==10 and p.locator('#project-search').evaluate('(e)=>e===document.activeElement'))
  p.set_viewport_size({'width':390,'height':844});p.locator('#project-type').select_option('tools');check('native mobile category',visible(p)==['Release queue','Squoosh'],visible(p));p.reload();check('category URL reload',visible(p)==['Release queue','Squoosh']);c.close()
  for w,h,label in [(1440,960,'desktop'),(390,844,'phone'),(320,568,'narrow'),(390,480,'short')]:
   for factor in [1,2]:
    c=b.new_context(viewport={'width':w,'height':h});p=c.new_page();p.on('pageerror',lambda e:report['pageErrors'].append(str(e)));p.goto(URL,wait_until='networkidle');p.evaluate('document.fonts.ready')
    text=p.evaluate(double) if factor==2 else None
    geometry=p.evaluate("""() => ({width:innerWidth,documentWidth:document.documentElement.scrollWidth,root:getComputedStyle(document.documentElement).fontSize,zoom:getComputedStyle(document.documentElement).zoom,cards:[...document.querySelectorAll('.work-card')].map(e=>({name:e.querySelector('h2').textContent,top:e.getBoundingClientRect().top,bottom:e.getBoundingClientRect().bottom,complete:e.getBoundingClientRect().top>=0&&e.getBoundingClientRect().bottom<=innerHeight})),brokenImages:[...document.images].filter(e=>e.complete&&!e.naturalWidth).map(e=>e.src)})""")
    p.screenshot(path=str(E/(label+'-'+str(factor)+'x.jpg')),type='jpeg',quality=86)
    item={'viewport':[w,h],'factor':factor,'geometry':geometry,'text':text};report['matrix'].append(item);save()
    assert geometry['width']==geometry['documentWidth'],item
    assert not geometry['brokenImages'],geometry['brokenImages']
    if text:
     assert text['root']=='16px' and text['zoom']=='1',text
     assert all(abs(x['afterFont']-2*x['beforeFont'])<.05 and (x['beforeLine'] is None or abs(x['afterLine']-2*x['beforeLine'])<.05) and x['appearanceBefore']==x['appearanceAfter'] for x in text['samples'])
    c.close()
 finally:b.close()
assert not report['pageErrors'],report['pageErrors']
report['passed']=True;save()
print(json.dumps({'passed':True,'interactions':len(report['interactions']),'matrix':len(report['matrix'])}))
