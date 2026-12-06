from pathlib import Path
import json,traceback
from playwright.sync_api import sync_playwright
R=Path('/home/nvidia/ping/productive-ui')
E=R/'evidence/v08/release-integration-49/stillwork65';E.mkdir(parents=True,exist_ok=True)
W=R/'.artifacts/canonical-stillwork65';W.mkdir(exist_ok=True)
FIX=R/'evidence/v08/stillwork-evolution-65/after-native-final.json'
SOURCE=json.loads(FIX.read_text())
CHROME='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'
URL='http://127.0.0.1:19544/demo/'
report={'checks':[],'pageErrors':[]}
def save(n,obj):(E/n).write_text(json.dumps(obj,ensure_ascii=False,indent=2))
def eq(a,b,p='$'):
 if type(a)!=type(b):return [{'path':p,'before':a,'after':b}]
 if isinstance(a,dict):
  out=[]
  for k in sorted(set(a)|set(b)):
   if k not in a or k not in b:out.append({'path':p+'.'+k,'before':a.get(k),'after':b.get(k)})
   else:out+=eq(a[k],b[k],p+'.'+k)
  return out
 if isinstance(a,list):
  if len(a)!=len(b):return [{'path':p,'beforeCount':len(a),'afterCount':len(b)}]
  return sum((eq(x,y,p+'['+str(i)+']') for i,(x,y) in enumerate(zip(a,b))),[])
 return [] if a==b else [{'path':p,'before':a,'after':b}]
def check(name,v):
 report['checks'].append({'name':name,'passed':bool(v)})
 print(('PASS ' if v else 'FAIL ')+name,flush=True)
 assert v,name
def options(page):
 if page.locator('#back-notes').is_visible():page.locator('#back-notes').click()
 if page.locator('#back-inbox').is_visible():page.locator('#back-inbox').click()
 if page.locator('.demo-options').get_attribute('open') is None:page.get_by_label('Workspace options',exact=True).click()
def export(page,name):
 options(page)
 with page.expect_download() as d:page.locator('#export-workspace').click()
 d.value.save_as(str(E/(name+'.json')))
 return json.loads((E/(name+'.json')).read_text())
def main():
 with sync_playwright() as p:
  profile=W/'profile'
  c=p.chromium.launch_persistent_context(str(profile),executable_path=CHROME,headless=True,args=['--no-sandbox'],viewport={'width':1440,'height':1000},accept_downloads=True)
  page=c.new_page();page.on('pageerror',lambda x:report['pageErrors'].append(str(x)))
  page.goto(URL,wait_until='networkidle');page.evaluate('document.fonts.ready')
  page.screenshot(path=str(E/'canonical-empty-desktop.png'))
  options(page)
  with page.expect_file_chooser() as fc:page.get_by_role('button',name='Import backup',exact=True).click()
  fc.value.set_files(str(FIX));page.locator('#confirm-notes-import').click()
  page.evaluate('document.fonts.ready')
  first=export(page,'canonical-native-before')
  dif=eq(SOURCE,first)
  save('source-comparison.json',{'differences':dif})
  check('All original and linked native fields exact after real canonical import',all(x['path']=='$.exportedAt' for x in dif))
  check('Canonical Manrope loaded',page.evaluate("document.fonts.check('14px Manrope')"))
  if page.locator('.demo-options').get_attribute('open') is not None:page.get_by_label('Workspace options',exact=True).click()
  page.screenshot(path=str(E/'canonical-populated-desktop.png'))
  page.evaluate('navigator.serviceWorker.ready')
  page.reload(wait_until='networkidle');page.wait_for_function('navigator.serviceWorker.controller !== null')
  c.new_cdp_session(page).send('Network.clearBrowserCache')
  c.close()
  c=p.chromium.launch_persistent_context(str(profile),executable_path=CHROME,headless=True,args=['--no-sandbox'],viewport={'width':390,'height':480},accept_downloads=True,offline=True)
  page=c.new_page();page.on('pageerror',lambda x:report['pageErrors'].append(str(x)))
  response=page.goto(URL,wait_until='networkidle');page.evaluate('document.fonts.ready')
  check('Entire browser closed; offline first navigation uses service worker',response.status==200 and response.from_service_worker)
  check('Canonical font loads offline',page.evaluate("document.fonts.check('14px Manrope')"))
  final=export(page,'canonical-native-offline')
  dif=eq(first,final);save('offline-full-comparison.json',{'differences':dif})
  check('Every full native field survives canonical offline browser restart',all(x['path']=='$.exportedAt' for x in dif))
  if page.locator('.demo-options').get_attribute('open') is not None:page.get_by_label('Workspace options',exact=True).click()
  page.screenshot(path=str(E/'canonical-offline-short.png'))
  c.close()
 check('No page errors',not report['pageErrors'])
 report['passed']=True;save('verification.json',report)
if __name__=='__main__':
 try:main()
 except Exception as e:
  report['exception']=str(e);report['traceback']=traceback.format_exc();save('verification.json',report);raise
