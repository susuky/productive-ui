from pathlib import Path
from datetime import datetime,timezone
import json,os,shutil,subprocess,socket,time,urllib.request,traceback
from playwright.sync_api import sync_playwright
ROOT=Path('/home/nvidia/ping/productive-ui');ACTUAL=Path('/home/nvidia/ping/training-atlas')
OWN=ROOT/'.artifacts/atlas-evolution-85';EVID=ROOT/'evidence/v08/atlas-evolution-85';DOC=ROOT/'docs/reviews/v08/atlas-evolution-85'
CHROME='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'
STATE=json.loads((OWN/'fixture-state.json').read_text());TRAIN=STATE['training_route'];NUTRITION='/nutrition?date=2026-12-06'
def dump(name,value):(EVID/name).write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
def owned(name,value):(OWN/name).write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
def launch(pw,name,viewport=None):
 return pw.chromium.launch_persistent_context(str(OWN/('profile-'+name)),executable_path=CHROME,headless=True,args=['--no-sandbox'],viewport=viewport or {'width':1440,'height':960},device_scale_factor=1,accept_downloads=True)
def fresh(page,port,route):
 page.goto('about:blank');page.goto(f'http://127.0.0.1:{port}/#'+route,wait_until='domcontentloaded');page.wait_for_timeout(700)
def login(page,workspace):
 if page.locator('input[name=name]').count():
  page.locator('input[name=name]').fill('Atlas evolution 85')
  page.locator('input[name=secret]').fill(json.loads((workspace/'local-development-access.json').read_text())['accessCode'])
  page.get_by_role('button',name='登入',exact=True).click();page.wait_for_timeout(1000)
def start_runtime(name,port,dist):
 workspace=OWN/('runtime-'+name)
 with socket.socket() as s:assert s.connect_ex(('127.0.0.1',port))!=0,('Owned port already in use',port)
 process=subprocess.Popen(['python3',str(ROOT/'docs/reviews/v08/atlas-evolution-78/start-thin-runtime.py'),'--workspace',str(workspace),'--port',str(port),'--dist',str(dist),'--source',str(ACTUAL)],cwd=ROOT,stdin=subprocess.DEVNULL,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,start_new_session=True)
 services=json.loads((OWN/'owned-services.json').read_text());services.append({'name':name,'pid':process.pid,'port':port,'workspace':str(workspace),'dist':str(dist)});owned('owned-services.json',services)
 for _ in range(100):
  assert process.poll() is None,'Runtime exited'
  try:
   with urllib.request.urlopen(f'http://127.0.0.1:{port}/',timeout=1) as response:
    if response.status==200:return workspace
  except Exception:time.sleep(.2)
 raise RuntimeError('Runtime unavailable')
def import_native(page,port,path):
 fresh(page,port,'/settings/data')
 summary=page.locator('summary').filter(has_text='從完整備份還原')
 if not summary.locator('..').evaluate('e=>e.open'):summary.click()
 summary.locator('..').locator('input[type=file]').set_input_files(str(path))
 page.get_by_role('button',name='確認還原或接續',exact=True).click()
 page.wait_for_timeout(1800)
 return page.locator('body').inner_text()
def expand_sets(page):
 for exercise in ['槓鈴深蹲','槓鈴臥推']:
  area=page.get_by_role('button',name='分析 '+exercise,exact=True).locator('xpath=ancestor::*[.//button[normalize-space()="新增組"]][1]')
  if not area.get_by_label('第 1 組 RPE',exact=True).is_visible():area.get_by_role('button',name='3 / 3 組 已記錄',exact=True).click()
def scale_text(page):
 return page.evaluate("""() => {
 const elements=[document.body,...document.body.querySelectorAll('*')].filter(e=>!['SCRIPT','STYLE','LINK','META'].includes(e.tagName));
 const originals=elements.map(e=>{const s=getComputedStyle(e);return {e,tag:e.tagName,text:(e.innerText||e.value||'').slice(0,80),font:parseFloat(s.fontSize),line:s.lineHeight,appearance:s.appearance}});
 const root=()=>({font:getComputedStyle(document.documentElement).fontSize,zoom:getComputedStyle(document.documentElement).zoom});
 const rootBefore=root();
 for(const x of originals){x.e.style.setProperty('font-size',x.font*2+'px','important');if(x.line!=='normal'&&Number.isFinite(parseFloat(x.line)))x.e.style.setProperty('line-height',parseFloat(x.line)*2+'px','important')}
 const records=originals.map(x=>{const s=getComputedStyle(x.e);return {tag:x.tag,text:x.text,fontBefore:x.font,fontAfter:parseFloat(s.fontSize),lineBefore:x.line,lineAfter:s.lineHeight,appearanceBefore:x.appearance,appearanceAfter:s.appearance}});
 return {rootBefore,rootAfter:root(),elementCount:records.length,fontFailures:records.filter(x=>Math.abs(x.fontAfter-x.fontBefore*2)>.05),lineFailures:records.filter(x=>x.lineBefore!=='normal'&&Math.abs(parseFloat(x.lineAfter)-parseFloat(x.lineBefore)*2)>.1),appearanceChanges:records.filter(x=>x.appearanceBefore!==x.appearanceAfter),records};
 }""")
def snapshot(page,name,extra=None):
 data={'url':page.url,'viewport':page.viewport_size,'body':page.locator('body').inner_text(),'metrics':page.evaluate("""()=>{
 const rect=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom}};
 const visible=e=>!!e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden';
 const controls=[...document.querySelectorAll('input,textarea,select,button,a,summary')].filter(visible).map(e=>({tag:e.tagName,type:e.type,ariaLabel:e.getAttribute('aria-label'),text:(e.innerText||'').slice(0,200),value:e.type==='password'||e.name==='secret'?'[redacted]':e.value,rect:rect(e)}));
 const launcher=document.querySelector('.page-coach-button'),nav=[...document.querySelectorAll('.mobile-nav')].find(visible);
 const lr=launcher&&visible(launcher)?rect(launcher):null;
 const overlap=lr?[...document.querySelectorAll('#main-content button,#main-content input,#main-content select,#main-content summary,#main-content h1,#main-content h2,#main-content .nutrition-summary')].filter(e=>visible(e)&&e!==launcher&&!e.contains(launcher)&&!launcher.contains(e)).map(e=>({text:(e.innerText||e.getAttribute('aria-label')||'').slice(0,120),rect:rect(e)})).filter(x=>Math.min(x.rect.right,lr.right)-Math.max(x.rect.x,lr.x)>1&&Math.min(x.rect.bottom,lr.bottom)-Math.max(x.rect.y,lr.y)>1):[];
 return {rootFont:getComputedStyle(document.documentElement).fontSize,rootZoom:getComputedStyle(document.documentElement).zoom,scrollX,scrollY,documentWidth:document.documentElement.scrollWidth,viewportWidth:innerWidth,nav:nav?rect(nav):null,launcher:lr,launcherParent:launcher?.closest('.page-coach-anchor')?.id||null,coachOverlaps:overlap,firstSetFields:controls.filter(x=>x.ariaLabel?.startsWith('第 1 組')),controls};
 }""")}
 if extra:data.update(extra)
 dump(name+'.json',data);page.screenshot(path=str(EVID/(name+'.png')),full_page=False)
 return data
def fail(stage,e,page=None):
 dump('harness-error-'+stage+'.json',{'error':repr(e),'traceback':traceback.format_exc()})
 if page:
  try:snapshot(page,stage+'-observed-failure')
  except Exception:pass
