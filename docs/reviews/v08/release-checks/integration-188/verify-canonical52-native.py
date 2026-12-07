from pathlib import Path
from datetime import datetime,timezone
from playwright.sync_api import sync_playwright
import json,subprocess,socket,time,base64,traceback
R=Path('/home/nvidia/ping/productive-ui')
E=R/'evidence/v08/release-checks/integration-188/canonical-native'
W=R/'.artifacts/release-integration-188/canonical-native'
E.mkdir(parents=True,exist_ok=True);W.mkdir(parents=True,exist_ok=True)
ORIGINAL=R/'evidence/v08/ordinary-evolution-183/qualified/native/sw-b.json'
ORIG=json.loads(ORIGINAL.read_text());EXPECTED=ORIG['workspace']
MAIN=next(n for n in EXPECTED['noteDrafts']if n.get('attachments'))
C='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'
PORT=24396;BASE='http://127.0.0.1:'+str(PORT);URL=BASE+'/demo/?scene=inbox&mode=after'
events=[];lifecycle=[];checks=[];server=None;serverlog=(E/'server.log').open('w')
def dump(name,data):(E/name).write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
def port_open():
 with socket.socket()as s:s.settimeout(.3);return s.connect_ex(('127.0.0.1',PORT))==0
def start_server():
 global server
 assert not port_open()
 server=subprocess.Popen(['/home/nvidia/ping/markword/.venv/bin/python','-m','http.server',str(PORT),'--bind','127.0.0.1','--directory',str(R/'docs')],stdout=serverlog,stderr=subprocess.STDOUT)
 for _ in range(100):
  if port_open():return
  time.sleep(.05)
 raise RuntimeError('Owned test server did not start')
def stop_server():
 global server
 if server is not None:
  server.terminate();server.wait(timeout=10);server=None
 assert not port_open()
def main_pids(profile):
 lines=subprocess.check_output(['ps','-eo','pid=,args='],text=True).splitlines()
 return [int(x.strip().split(None,1)[0])for x in lines if len(x.strip().split(None,1))==2 and x.strip().split(None,1)[1].startswith(C+' ')and str(profile)in x and '--type='not in x]
def launch(pw,profile,label,offline,new):
 disk=subprocess.check_output(['df','-P','/'],text=True);assert int(disk.splitlines()[1].split()[4].strip('%'))<80
 if new:assert not profile.exists()
 c=pw.chromium.launch_persistent_context(str(profile),executable_path=C,headless=True,viewport={'width':1440,'height':1000},accept_downloads=True,args=['--no-sandbox'])
 urls=[p.url for p in c.pages];assert all(x=='about:blank'for x in urls)
 c.set_offline(offline);p=c.pages[0];p.set_default_timeout(15000)
 p.on('pageerror',lambda e:events.append({'phase':label,'message':str(e)}))
 ids=main_pids(profile);assert len(ids)==1
 state={'phase':label,'profile':str(profile),'pid':ids[0],'newProfile':new,'startPages':urls,'offlineBeforeNavigation':offline,'ownedServerOpen':port_open(),'df':disk}
 lifecycle.append(state);dump('browser-lifecycle.json',lifecycle)
 p.goto(URL,wait_until='load');p.get_by_role('button',name='Documents',exact=True).wait_for();return c,p,state
def close(c,state):
 c.close();state['closed']=True;state['mainChromePIDGone']=not Path('/proc/'+str(state['pid'])).exists();assert state['mainChromePIDGone'];dump('browser-lifecycle.json',lifecycle)
def menu(p):
 details=p.locator('.demo-options')
 if details.get_attribute('open')is None:details.locator('summary').click()
def import_native(p,path):
 menu(p)
 with p.expect_file_chooser()as fc:p.get_by_role('button',name='Import workspace',exact=True).click()
 fc.value.set_files(str(path));p.locator('#confirm-notes-import').click()
 p.get_by_role('button',name='Documents',exact=True).click()
def export(p,label):
 menu(p)
 with p.expect_download()as ev:p.locator('#export-workspace').click()
 out=E/(label+'.json');ev.value.save_as(str(out));actual=json.loads(out.read_text())
 a=dict(ORIG);b=dict(actual);before=a.pop('exportedAt');after=b.pop('exportedAt');assert a==b
 raw=out.read_bytes().replace(json.dumps(after).encode(),json.dumps(before).encode(),1);assert raw==ORIGINAL.read_bytes()
 return {'file':str(out.relative_to(R)),'bytes':out.stat().st_size,'allFieldsIDsOrderRelationshipsAndOriginalImageDataEqual':True,'allBytesEqualAfterOnlyExportTimeReplacement':True,'naturalMetadata':[{'path':'$.exportedAt','before':before,'after':after}]}
def full_ui(p,label):
 p.get_by_role('button',name='Documents',exact=True).click();p.locator('.note-row').filter(has_text=MAIN['title']).click()
 assert p.locator('#note-title').input_value()==MAIN['title'] and p.locator('#note-body').input_value()==MAIN['body']
 imgs=p.locator('#note-images img').evaluate_all('(es)=>es.map(e=>({src:e.getAttribute("src"),name:e.alt,width:e.naturalWidth,height:e.naturalHeight}))')
 assert imgs==[{'src':x['dataURL'],'name':x['name'],'width':x['width'],'height':x['height']}for x in MAIN['attachments']]
 originals=[]
 for media in MAIN['attachments']:
  with p.expect_download()as ev:p.get_by_role('link',name='Download '+media['name'],exact=True).click()
  out=E/(label+'-'+media['name']);ev.value.save_as(str(out));assert out.read_bytes()==base64.b64decode(media['dataURL'].split(',',1)[1])
  originals.append({'file':str(out.relative_to(R)),'bytes':out.stat().st_size,'fullOriginalBytesEqual':True})
 p.locator('#note-body').blur();p.screenshot(path=str(E/(label+'-desktop.jpg')),quality=88)
 p.set_viewport_size({'width':390,'height':844});p.screenshot(path=str(E/(label+'-phone.jpg')),quality=88)
 assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
 p.set_viewport_size({'width':1440,'height':1000})
 result={'phase':label,'completePendingTitle':p.locator('#note-title').input_value(),'completePendingBody':p.locator('#note-body').input_value(),'allOriginalImageMetadataAndRenderedBytesEqual':True,'downloads':originals,'savedNotes':EXPECTED['notes'],'otherPendingNotes':[n for n in EXPECTED['noteDrafts']if n['id']!=MAIN['id']],'conversationAndReplyState':EXPECTED['tickets'],'noPhoneOverflow':True}
 dump(label+'-complete-ui-values.json',result);return result
try:
 with sync_playwright()as pw:
  start_server();profile=W/'profile-original';c,p,state=launch(pw,profile,'canonical-online',False,True)
  try:
   p.screenshot(path=str(E/'canonical52-blank-desktop.jpg')),p.get_by_role('button',name='Documents',exact=True).wait_for()
   import_native(p,ORIGINAL);full_ui(p,'canonical-online');checks.append({'phase':'canonical-online','nativeExport':export(p,'canonical-online-native')})
   p.evaluate('navigator.serviceWorker.ready.then(r=>r.scope)');p.wait_for_function('!!navigator.serviceWorker.controller')
   p.reload(wait_until='load');full_ui(p,'canonical-online-reloaded')
   page=c.new_page();page.goto(BASE+'/studies/plain-brief-bookshop/refinement-15/',wait_until='load');page.get_by_role('button',name='書目管理',exact=True).wait_for()
   page.set_viewport_size({'width':1440,'height':900});page.screenshot(path=str(E/'bookshop15-initial-desktop.jpg')),page.close()
  finally:close(c,state)
  stop_server()
  dump('all-owned-off-before-cold.json',{'at':datetime.now(timezone.utc).isoformat(),'ownedBrowserPIDsGone':all(not Path('/proc/'+str(x['pid'])).exists()for x in lifecycle),'ownedPort':PORT,'ownedPortClosed':not port_open(),'sharedServerPIDUnchanged':Path('/proc/3307356').exists()})
  c,p,state=launch(pw,profile,'whole-chrome-cold-offline',True,False)
  try:
   assert not port_open() and p.evaluate('navigator.onLine===false')
   checks.append({'phase':'whole-chrome-cold-offline','nativeExport':export(p,'cold-native-export')});full_ui(p,'whole-chrome-cold-offline')
  finally:close(c,state)
  start_server();c,p,state=launch(pw,W/'profile-fresh','fresh-native-import',False,True)
  try:
   import_native(p,E/'cold-native-export.json');full_ui(p,'fresh-native-import');checks.append({'phase':'fresh-native-import','nativeExport':export(p,'fresh-native-reexport')})
  finally:close(c,state)
  stop_server()
 assert not events
 dump('verification.json',{'passed':True,'source':'canonical Stillwork52','originalFixture':str(ORIGINAL.relative_to(R)),'nativeOriginalBytes':ORIGINAL.stat().st_size,'checks':checks,'wholeBrowserProcesses':lifecycle,'completePendingBodyCharacters':len(MAIN['body']),'originalImages':len(MAIN['attachments']),'pageErrors':events})
 print(json.dumps({'passed':True,'checks':len(checks),'nativeOriginalBytes':ORIGINAL.stat().st_size,'completePendingBodyCharacters':len(MAIN['body']),'originalImages':len(MAIN['attachments'])}))
except BaseException:
 dump('browser-events.json',events);(E/'failure.log').write_text(traceback.format_exc());raise
finally:
 if server is not None:stop_server()
 serverlog.close()
