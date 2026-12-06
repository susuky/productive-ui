from pathlib import Path
from datetime import datetime,timezone
import json,subprocess,os,signal,socket,time,urllib.request,zipfile,traceback
from playwright.sync_api import sync_playwright
R=Path('/home/nvidia/ping/productive-ui');D=R/'docs/reviews/v08/kanso-evolution-98';E=R/'evidence/v08/kanso-evolution-98';W=R/'.artifacts/kanso-evolution-98'
SOURCE=R/'evidence/v08/kanso-cold-92/native-export-one.zip';NOTE='164972ca-555c-4b43-a35a-ff0c810ac2ca'
CHROME='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'
es=(R/'skills/productive-ui/scripts/text-enlargement.mjs').read_text()
enlarge='('+es[es.index('export async function enlargeText'):es.index('export async function observeEnlargedText')].replace('export ','',1).strip()+')'
def save(name,value):(E/(name+'.json')).write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
def export(p,name):
 p.get_by_role('button',name='設定',exact=True).click()
 with p.expect_download() as ev:p.get_by_role('button',name='匯出工作空間',exact=True).click()
 out=E/(name+'.zip');ev.value.save_as(str(out));assert ev.value.failure() is None;return out
def scale(p):
 p.evaluate("document.documentElement.style.setProperty('font-size','16px','important');document.documentElement.style.setProperty('zoom','1','important')")
 r=p.evaluate(enlarge,{'factor':2,'includeRoot':False});assert r['complete'] and r['rootFontSize']['actual']=='16px';return r
processes=[];records=[];native=[];browser=None
try:
 for name,port,dist in [('baseline',23798,R/'.artifacts/kanso-evolution-89/dist-integrated-actual'),('candidate',23800,W/'dist-frozen')]:
  with socket.socket() as s:assert s.connect_ex(('127.0.0.1',port))!=0
  data=W/('runtime-'+name);log=(E/('runtime-'+name+'.log')).open('w')
  proc=subprocess.Popen(['node',str(D/'runtime.mjs'),str(dist),str(data),str(port),str(port+1)],stdout=log,stderr=subprocess.STDOUT,start_new_session=True)
  processes.append((name,port,data,proc))
  for _ in range(100):
   assert proc.poll() is None,'Runtime exited'
   try:
    with urllib.request.urlopen(f'http://127.0.0.1:{port}/',timeout=1) as r:
     if r.status==200:break
   except Exception:time.sleep(.15)
 with sync_playwright() as pw:
  browser=pw.chromium.launch(executable_path=CHROME,headless=True,args=['--no-sandbox'])
  for name,port,data,proc in processes:
   c=browser.new_context(viewport={'width':1440,'height':960},accept_downloads=True);p=c.new_page();p.set_default_timeout(15000);url=f'http://127.0.0.1:{port}/'
   p.goto(url,wait_until='networkidle');p.get_by_role('button',name='新增筆記本',exact=True).click();p.get_by_role('textbox',name='筆記本名稱',exact=True).fill('取材與日常 / Field notes')
   parent=p.get_by_role('button',name='上層筆記本',exact=True).inner_text();p.screenshot(path=str(E/(name+'-new-notebook.png')))
   p.get_by_role('button',name='儲存',exact=True).click();p.get_by_role('dialog',name='新增筆記本',exact=True).wait_for(state='hidden')
   nativePath=export(p,name+'-new-notebook-native');workspace=json.loads(zipfile.ZipFile(nativePath).read('workspace.json'));created=[x for x in workspace['notebooks'] if x['name']=='取材與日常 / Field notes'];assert len(created)==1
   native.append({'build':name,'default_parent_text':parent,'created_notebook':created[0]})
   if name=='candidate':assert parent.strip()=='最上層' and not created[0].get('parent_id'),created
   p.get_by_role('button',name='設定',exact=True).click()
   with p.expect_file_chooser() as ev:p.get_by_role('button',name='匯入檔案',exact=True).click()
   ev.value.set_files(str(SOURCE));p.wait_for_timeout(1600);p.goto(url+'?note='+NOTE,wait_until='networkidle')
   editor=p.get_by_role('textbox',name='筆記內容',exact=True);editor.wait_for();content=editor.inner_text();assert 'MIDDLE92' in content and '結尾：' in content
   imported=export(p,name+'-imported-native');originalZip=zipfile.ZipFile(SOURCE);currentZip=zipfile.ZipFile(imported)
   members=[n for n in originalZip.namelist() if n!='workspace.json'];comparison=[{'file':n,'byte_equal':originalZip.read(n)==currentZip.read(n)} for n in members];assert all(x['byte_equal'] for x in comparison);save(name+'-native-members',{'passed':True,'members':comparison,'editorCharacters':len(content)})
   for width,height in [(1440,960),(390,844),(320,568),(390,480)]:
    for factor in [1,2]:
     p.set_viewport_size({'width':width,'height':height});p.goto('about:blank');p.goto(url+'?note='+NOTE,wait_until='networkidle');p.get_by_role('textbox',name='筆記內容',exact=True).wait_for()
     metrics=scale(p) if factor==2 else None
     observation=p.evaluate("""()=>{
const box=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,right:r.right,bottom:r.bottom,width:r.width,height:r.height}};
const header=document.querySelector('header.content-toolbar'),trigger=header.querySelector('button.mobile-tabs-trigger'),title=trigger.querySelector('.mobile-current-title'),range=document.createRange();range.selectNodeContents(title);
return {header:box(header),trigger:box(trigger),title:box(title),glyphs:box(range),titleText:title.innerText,font:getComputedStyle(title).fontSize,lineHeight:getComputedStyle(title).lineHeight,viewport:[innerWidth,innerHeight],documentWidth:document.documentElement.scrollWidth,body:document.body.innerText}
}""")
     key=f'{name}-{width}x{height}-{factor}x';save(key,{'observation':observation,'enlargement':metrics});p.screenshot(path=str(E/(key+'.png')));records.append({'build':name,'key':key,**observation})
     if name=='candidate':
      assert observation['glyphs']['y']>=-.5 and observation['glyphs']['bottom']<=observation['header']['bottom']+.5,observation
      assert observation['trigger']['y']>=-.5 and observation['trigger']['bottom']<=observation['header']['bottom']+.5,observation
      assert observation['documentWidth']<=width,observation
      assert p.get_by_role('textbox',name='筆記內容',exact=True).inner_text()==content
   c.close()
  browser.close();browser=None
 save('verification',{'at':datetime.now(timezone.utc).isoformat(),'passed':True,'matchedStates':len(records),'native':native,'records':records});print('KANSO98_MATCHED_NATIVE_PASS',len(records),flush=True)
except BaseException as error:
 save('failure',{'error':repr(error),'traceback':traceback.format_exc(),'native':native,'records':records});raise
finally:
 if browser:
  try:browser.close()
  except Exception:pass
 cleanup=[]
 for name,port,data,proc in processes:
  if proc.poll() is None:os.killpg(proc.pid,signal.SIGTERM)
  try:proc.wait(timeout=6)
  except subprocess.TimeoutExpired:pass
  cleanup.append({'name':name,'pid':proc.pid,'port':port,'closed':proc.poll() is not None,'runtime':str(data)})
 save('cleanup',cleanup)
