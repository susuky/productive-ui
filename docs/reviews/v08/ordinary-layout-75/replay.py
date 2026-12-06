from pathlib import Path
import json,traceback,argparse
from playwright.sync_api import sync_playwright
R=Path('/home/nvidia/ping/productive-ui');E=R/'evidence/v08/ordinary-layout-75';W=R/'.artifacts/ordinary-layout-75'
CHROME='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'
ap=argparse.ArgumentParser();ap.add_argument('--product',choices=['all','stillwork','bookshop'],default='all');ap.add_argument('--run-name',default='');args=ap.parse_args()
if args.run_name:E=E/args.run_name;W=W/args.run_name
E.mkdir(parents=True,exist_ok=True);W.mkdir(parents=True,exist_ok=True)
report={'checks':[],'matrices':[],'pageErrors':[]}
def save(n,v):(E/(n+'.json')).write_text(json.dumps(v,ensure_ascii=False,indent=2)+'\n')
def check(n,v):
 report['checks'].append({'name':n,'passed':bool(v)});print(('PASS ' if v else 'FAIL ')+n,flush=True);assert v,n
def equal(a,b):return {k:v for k,v in a.items() if k!='exportedAt'}=={k:v for k,v in b.items() if k!='exportedAt'}
def launch(pw,path,offline=False):
 c=pw.chromium.launch_persistent_context(str(path),executable_path=CHROME,headless=True,args=['--no-sandbox'],viewport={'width':1440,'height':960},accept_downloads=True,offline=offline)
 p=c.new_page();p.on('pageerror',lambda e:report['pageErrors'].append(str(e)));return c,p
def sw_options(p):
 if p.locator('.demo-options').get_attribute('open') is None:p.get_by_label('Workspace options',exact=True).click()
def sw_import(p,path):
 sw_options(p)
 with p.expect_file_chooser() as fc:p.get_by_role('button',name='Import backup',exact=True).click()
 fc.value.set_files(str(path));p.locator('#confirm-notes-import').click()
def sw_export(p,name):
 sw_options(p)
 with p.expect_download() as d:p.locator('#export-workspace').click()
 d.value.save_as(str(E/(name+'.json')));return json.loads((E/(name+'.json')).read_text())
def book_data(p):p.get_by_role('button',name='書目與資料',exact=True).click()
def book_import(p,path):
 book_data(p);p.locator('#backupFile').set_input_files(str(path));p.locator('[data-action=confirm-import]').click();p.locator('[data-action=close]:visible').first.click()
def book_export(p,name):
 book_data(p)
 with p.expect_download() as d:p.get_by_role('button',name='匯出全部資料',exact=True).click()
 d.value.save_as(str(E/(name+'.json')));p.locator('[data-action=close]:visible').first.click();return json.loads((E/(name+'.json')).read_text())
def book_record(p):
 p.locator('#navDesk').click();p.locator('[data-action=record][data-id="r-1"]').first.click();p.locator('.record-heading h3').wait_for(state='visible')
def enlarge(p,name):
 p.evaluate("""() => {window.__fonts75=Array.from(document.querySelectorAll('*')).filter(e=>e instanceof HTMLElement&&e!==document.documentElement).map((e,i)=>{const s=getComputedStyle(e);return {e,i,font:parseFloat(s.fontSize),line:s.lineHeight,appearance:s.appearance,minWidth:s.minWidth,fieldSizing:s.fieldSizing,tag:e.tagName,id:e.id}});for(const r of window.__fonts75){r.e.style.fontSize=(r.font*2)+'px';const n=parseFloat(r.line);if(Number.isFinite(n))r.e.style.lineHeight=(n*2)+'px';}}""")
 p.wait_for_function("window.__fonts75.every(r=>Math.abs(parseFloat(getComputedStyle(r.e).fontSize)-r.font*2)<0.01)")
 proof=p.evaluate("""()=>({root:getComputedStyle(document.documentElement).fontSize,zoom:getComputedStyle(document.documentElement).zoom,values:window.__fonts75.map(r=>{const s=getComputedStyle(r.e);return {index:r.i,tag:r.tag,id:r.id,beforeFont:r.font,afterFont:parseFloat(s.fontSize),beforeLine:r.line,afterLine:s.lineHeight,beforeAppearance:r.appearance,afterAppearance:s.appearance,beforeMinWidth:r.minWidth,afterMinWidth:s.minWidth,beforeFieldSizing:r.fieldSizing,afterFieldSizing:s.fieldSizing}})})""")
 save(name+'-fonts',proof);check(name+' all fonts doubled without root/zoom/appearance changes',proof['zoom']=='1' and all(abs(v['beforeFont']*2-v['afterFont'])<.01 and v['beforeAppearance']==v['afterAppearance'] for v in proof['values']))
 return proof
def frame(p,name,product):
 selectors=['#current-scene','.scene-picker > summary','.demo-options > summary','.demo-bar .wordmark'] if product=='stillwork' else ['.record-heading h3','.record-heading .record-code','.record-heading>.status-label','.receipt-date']
 m=p.evaluate("""sels=>({viewport:{width:innerWidth,height:innerHeight},root:getComputedStyle(document.documentElement).fontSize,zoom:getComputedStyle(document.documentElement).zoom,pageOverflow:Math.max(0,document.documentElement.scrollWidth-innerWidth),elements:Object.fromEntries(sels.map(s=>{const e=document.querySelector(s);const r=e.getBoundingClientRect();return [s,{text:e.textContent,value:e.value??null,rect:{x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom},font:getComputedStyle(e).fontSize,display:getComputedStyle(e).display}]}))})""",selectors)
 p.screenshot(path=str(E/(name+'.png')));save(name,m);report['matrices'].append({'name':name,**m});return m
def main():
 with sync_playwright() as pw:
  for product,versions,fixture in [('stillwork',[39,40],R/'evidence/v08/stillwork-redo-74/after-native-final.json'),('bookshop',[2,3],R/'evidence/v08/ordinary-cold-71/bookshop-native-export.json')]:
   if args.product not in ['all',product]:continue
   original=json.loads(fixture.read_text())
   for index,version in enumerate(versions):
    label='before' if index==0 else 'after';prefix=product+'-'+label
    path=f'studies/stillwork/refinement-{version}/demo/' if product=='stillwork' else f'studies/plain-brief-bookshop/refinement-{version}/'
    url='http://127.0.0.1:19544/'+path;c,p=launch(pw,W/(prefix+'-profile'));p.goto(url,wait_until='networkidle')
    (sw_import if product=='stillwork' else book_import)(p,fixture)
    exported=(sw_export if product=='stillwork' else book_export)(p,prefix+'-native-import');check(prefix+' complete native import exact',equal(original,exported))
    for width,height in [(1440,960),(390,844),(390,480),(320,780)]:
     for doubled in [False,True]:
      p.set_viewport_size({'width':width,'height':height});p.goto(url,wait_until='networkidle')
      if product=='bookshop':book_record(p)
      name=prefix+f'-{width}x{height}'+('-text2x' if doubled else '-normal')
      if doubled:enlarge(p,name)
      m=frame(p,name,product);check(name+' page width fits',m['pageOverflow']==0)
      if product=='stillwork' and width==320 and doubled:
       title=m['elements']['#current-scene']['rect'];options=m['elements']['.demo-options > summary']['rect']
       overlap=max(0,min(title['right'],options['right'])-max(title['x'],options['x']))*max(0,min(title['bottom'],options['bottom'])-max(title['y'],options['y']))
       save(prefix+'-header-collision',{'overlapArea':overlap,'title':title,'options':options})
       if index==1:check('Stillwork narrow enlarged title and options do not overlap',overlap==0 and title['x']>=0 and title['right']<=320)
       p.locator('.scene-picker > summary').click();p.screenshot(path=str(E/(name+'-menu.png')));check(name+' workspace menu remains operable',p.get_by_role('button',name='Documents',exact=True).is_visible());p.get_by_role('button',name='Documents',exact=True).click()
      if product=='bookshop':
       check(name+' full name retained',m['elements']['.record-heading h3']['text']==original['data']['reservations'][0]['name'])
       if index==1 and width==390 and height==480 and doubled:check('Bookshop date visible beside complete enlarged identity',m['elements']['.receipt-date']['rect']['bottom']<=480)
    p.set_viewport_size({'width':390,'height':480});p.goto(url,wait_until='networkidle')
    final=(sw_export if product=='stillwork' else book_export)(p,prefix+'-native-final');check(prefix+' viewing changes no native field',equal(original,final))
    if index==1:
     p.evaluate('navigator.serviceWorker.ready');p.reload(wait_until='networkidle');p.wait_for_function('navigator.serviceWorker.controller!==null');c.new_cdp_session(p).send('Network.clearBrowserCache');c.close()
     c,p=launch(pw,W/(prefix+'-profile'),True);response=p.goto(url,wait_until='networkidle');check(prefix+' offline first navigation after whole browser restart',response.status==200 and response.from_service_worker)
     offline=(sw_export if product=='stillwork' else book_export)(p,prefix+'-native-offline');check(prefix+' complete native state survives offline restart',equal(final,offline))
    c.close()
 check('No page errors',not report['pageErrors']);report['passed']=True;save('verification',report)
if __name__=='__main__':
 try:main()
 except Exception as e:
  report['exception']=str(e);report['traceback']=traceback.format_exc();save('verification',report);raise
