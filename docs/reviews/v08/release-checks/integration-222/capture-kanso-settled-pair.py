from pathlib import Path
from datetime import datetime,timezone
import json,os,socket,subprocess,time
from playwright.sync_api import sync_playwright
R=Path('/home/nvidia/ping/productive-ui');W=R/'.artifacts/release-integration-222'
E=R/'evidence/v08/release-checks/integration-222/kanso-native-clean';E.mkdir(exist_ok=False)
NODE='/home/nvidia/.nvm/versions/node/v24.15.0/bin/node';SERVER=R/'.artifacts/kanso-evolution-212/server.mjs'
CHROME='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'
results={'at':datetime.now(timezone.utc).isoformat(),'complete':False,'views':[]}
with sync_playwright()as pw:
 for label,dist in [('before',R/'.artifacts/release-integration-213/kanso-dist-before-current'),('after',W/'kanso-dist')]:
  for port in [24568,24569]:
   with socket.socket()as s:assert s.connect_ex(('127.0.0.1',port))!=0
  log=(W/'kanso-native'/('clean-'+label+'-server.log')).open('w')
  env={**os.environ,'DATA_DIR':str(W/'kanso-native'/('visual-'+label+'-data')),'PORT':'24568','PREVIEW_PORT':'24569','KANSO_DIST_DIR':str(dist)}
  proc=subprocess.Popen([NODE,str(SERVER)],cwd=W/'kanso-source',env=env,stdin=subprocess.PIPE,stdout=log,stderr=subprocess.STDOUT,text=True)
  ctx=None
  try:
   for _ in range(100):
    with socket.socket()as s:
     if s.connect_ex(('127.0.0.1',24568))==0:break
    assert proc.poll()is None;time.sleep(.1)
   ctx=pw.chromium.launch_persistent_context(str(W/'kanso-native'/('visual-'+label+'-profile')),executable_path=CHROME,headless=True,args=['--no-sandbox'],accept_downloads=True,viewport={'width':1440,'height':1000})
   page=ctx.pages[0];page.goto('http://127.0.0.1:24568/?view=home',wait_until='networkidle');page.locator('[data-desk-note]').first.wait_for()
   page.evaluate('document.fonts.ready')
   if label=='after':assert '/assets/index-DqXwWIqo.js' in page.locator('script[src]').evaluate_all('(es)=>es.map(e=>new URL(e.src).pathname)')
   assert '已匯入'not in page.locator('body').inner_text()
   for width,height in [(1440,1000),(390,844),(320,700)]:
    page.set_viewport_size({'width':width,'height':height})
    page.evaluate("()=>{for(const e of document.querySelectorAll('*')){if(e instanceof HTMLElement&&e.scrollTop)e.scrollTop=0};window.scrollTo(0,0)}")
    data=page.evaluate("""() => ({width:innerWidth,height:innerHeight,documentWidth:document.documentElement.scrollWidth,rows:[...document.querySelectorAll('[data-desk-note]')].map(e=>{const r=e.getBoundingClientRect();const full=r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth;return {text:e.innerText,rect:{x:r.x,y:r.y,width:r.width,height:r.height},fullViewportBounds:full,unobscured:full&&[r.top+2,(r.top+r.bottom)/2,r.bottom-2].every(y=>{const hit=document.elementFromPoint((r.left+r.right)/2,y);return hit&&(hit===e||e.contains(hit))})}})})""")
    data['geometricFullRows']=sum(x['fullViewportBounds']for x in data['rows']);data['unobscuredFullRows']=sum(x['unobscured']for x in data['rows'])
    data['variant']=label;assert data['documentWidth']<=width
    name='home-'+label+'-'+str(width)
    page.screenshot(path=str(E/(name+'.png')));(E/(name+'.json')).write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n');results['views'].append(data)
   assert '已匯入'not in page.locator('body').inner_text()
  finally:
   if ctx:ctx.close()
   if proc.poll()is None:proc.stdin.write('close\n');proc.stdin.flush();proc.wait(timeout=20)
   log.close();assert proc.returncode==0
results['complete']=True
(E/'matched-home-metrics.json').write_text(json.dumps(results,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'complete':True,'views':[{'variant':x['variant'],'width':x['width'],'height':x['height'],'unobscuredFullRows':x['unobscuredFullRows']}for x in results['views']]},ensure_ascii=False))
