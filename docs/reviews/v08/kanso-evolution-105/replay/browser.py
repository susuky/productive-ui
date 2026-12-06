import sys,json,traceback,subprocess,time,socket,urllib.request,shutil,datetime
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path('/home/nvidia/ping/productive-ui')
w=root/'.artifacts/kanso-evolution-105';e=root/'evidence/v08/kanso-evolution-105'
fixture=root/'evidence/v08/kanso-cold-99/workspace-before.zip'
pw=sync_playwright().start()
ctx=None;server=None;profile=None;runtime=None;page=None;label=None
def record(name,value):
 (e/(name+'.json')).write_text(json.dumps(value,ensure_ascii=False,indent=2))
 print(json.dumps({'record':name,'value':value},ensure_ascii=False),flush=True)
def start(which,dist):
 global ctx,server,profile,runtime,page,label
 label=which
 for port in [23999,24000]:
  s=socket.socket();s.setsockopt(socket.SOL_SOCKET,socket.SO_REUSEADDR,1);s.bind(('127.0.0.1',port));s.close()
 profile=w/('profile-'+label);runtime=w/('runtime-'+label)
 if profile.exists() or runtime.exists():raise RuntimeError('Profile/runtime already exists')
 log=(e/('runtime-'+label+'.log')).open('w')
 server=subprocess.Popen(['node',str(w/'launcher.mjs'),str(dist),str(runtime)],stdout=log,stderr=subprocess.STDOUT)
 for _ in range(200):
  try:urllib.request.urlopen('http://127.0.0.1:23999',timeout=1);break
  except Exception:
   if server.poll() is not None:raise RuntimeError('Runtime exited '+str(server.returncode))
   time.sleep(.1)
 else:raise RuntimeError('Runtime not ready')
 ctx=pw.chromium.launch_persistent_context(str(profile),executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,viewport={'width':1440,'height':960},permissions=['clipboard-read','clipboard-write'],args=['--no-sandbox'])
 page=ctx.pages[0] if ctx.pages else ctx.new_page()
 page.set_default_timeout(7000)
 page.goto('http://127.0.0.1:23999')
 page.wait_for_timeout(600)
 print('STARTED '+label,flush=True)
def stop():
 global ctx,server
 if ctx:ctx.close();ctx=None
 if server:
  server.terminate()
  try:server.wait(timeout=10)
  except subprocess.TimeoutExpired:server.kill();server.wait()
  server=None
 for p in [profile,runtime]:
  if p and p.exists():shutil.rmtree(p)
def scale(factor):
 if not page.evaluate('Boolean(window.coldScale)'):
  page.evaluate((root/'.artifacts/kanso-cold-99/scale-method.js').read_text())
 result=page.evaluate('(n)=>window.coldScale(n)',factor)
 return result
def home():
 buttons=page.get_by_role('button',name='kanso 筆記總覽',exact=True)
 if buttons.count() and buttons.first.is_visible():buttons.first.click()
 else:page.get_by_role('button',name='筆記總覽',exact=True).click()
 page.locator('#desk-results[aria-busy="false"]').wait_for()
def settings():
 if not page.get_by_role('button',name='設定',exact=True).first.is_visible():
  page.get_by_role('button',name='開啟導覽',exact=True).first.click()
 page.get_by_role('button',name='設定',exact=True).click()
 return page.get_by_role('dialog',name='設定',exact=True)
def import_fixture():
 dialog=settings()
 with page.expect_file_chooser() as event:dialog.get_by_role('button',name='匯入檔案',exact=True).click()
 event.value.set_files(str(fixture))
 page.wait_for_timeout(1300)
 print(page.locator('body').inner_text()[-1800:],flush=True)
def export_workspace(name):
 dialog=settings()
 with page.expect_download() as event:dialog.get_by_role('button',name='匯出工作空間',exact=True).click()
 download=event.value;download.save_as(str(e/name))
 if dialog.is_visible():dialog.get_by_role('button',name='關閉',exact=True).click()
 print('EXPORTED '+name,flush=True)
def overview_geometry():
 return page.evaluate("""() => ({viewport:{width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth},rows:[...document.querySelectorAll('#desk-results .desk-record')].map(el=>{const r=el.getBoundingClientRect();const title=el.querySelector('strong');const text=el.querySelector('.desk-record-copy>span');const tr=text.getBoundingClientRect();const s=getComputedStyle(text);return {id:el.querySelector('[data-desk-note]').dataset.deskNote,title:title.innerText,excerpt:text.innerText,x:r.x,y:r.y,width:r.width,height:r.height,previewHeight:tr.height,lineHeight:s.lineHeight,fontSize:s.fontSize,lineClamp:s.webkitLineClamp,display:s.display,overflow:s.overflow,titleHeight:title.getBoundingClientRect().height};})})""")
def screenshot(name):page.screenshot(path=str(e/name),type='jpeg',quality=78)
try:
 for line in sys.stdin:
  try:
   cmd=json.loads(line)
   with (e/'commands.ndjson').open('a') as log:log.write(json.dumps({'at':datetime.datetime.now(datetime.timezone.utc).isoformat(),**cmd},ensure_ascii=False)+'\n')
   exec(cmd['code'],globals());print('COMMAND_DONE',flush=True)
  except Exception as ex:
   result={'error':repr(ex),'trace':traceback.format_exc()}
   with (e/'failures.ndjson').open('a') as log:log.write(json.dumps(result,ensure_ascii=False)+'\n')
   print(json.dumps(result,ensure_ascii=False),flush=True)
finally:
 stop();pw.stop();print('CLOSED',flush=True)
