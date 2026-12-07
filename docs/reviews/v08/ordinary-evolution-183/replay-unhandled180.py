from pathlib import Path
import subprocess,json,os,signal,time,socket
from playwright.sync_api import sync_playwright
D=Path('docs/reviews/v08/ordinary-evolution-183')
E=Path('evidence/v08/ordinary-evolution-183/baseline-unhandled')
A=Path('.artifacts/ordinary-evolution-183/baseline-unhandled')
commands=[json.loads(l)['code'] for l in Path('evidence/v08/ordinary-cold-180/commands.jsonl').read_text().splitlines()][:13]
p=subprocess.Popen(['node',str(D/'replay-unhandled180.mjs')],stdin=subprocess.PIPE,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True,start_new_session=True,bufsize=1)
pg=p.pid
p.stdin.write('\n'.join(commands)+'\n');p.stdin.flush();p.stdin.close()
with (E/'raw-replay.log').open('w') as out:
 for line in p.stdout:
  out.write(line);out.flush()
  if 'Node.js v' in line:
   try:os.killpg(pg,signal.SIGKILL)
   except ProcessLookupError:pass
  if any(x in line for x in ['whole-field-undo','bk-pending','error','Node.js']):print(line,flush=True)
p.wait()
try:os.killpg(pg,signal.SIGKILL)
except ProcessLookupError:pass
time.sleep(1)
def ports():
 out={}
 for port in [24386,24387,24388,24389,19544]:
  s=socket.socket();s.settimeout(.2);out[str(port)]=s.connect_ex(('127.0.0.1',port))==0;s.close()
 return out
pre={'driverExitCode':p.returncode,'terminatedProcessGroup':pg,'listening':ports(),'df':subprocess.check_output(['df','-P','/'],text=True)}
(E/'shutdown.json').write_text(json.dumps(pre,indent=2));print(json.dumps(pre),flush=True)
with sync_playwright() as pw:
 ctx=pw.chromium.launch_persistent_context(str(A/'original'),executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,viewport={'width':1440,'height':1000},accept_downloads=True,args=['--disable-dev-shm-usage'])
 page=ctx.pages[0];ctx.set_offline(True)
 before={'url':page.url,'online':page.evaluate('navigator.onLine')}
 page.goto('http://127.0.0.1:24386/studies/plain-brief-bookshop/refinement-14/index.html')
 page.get_by_role('button',name='書目管理',exact=True).click()
 page.get_by_role('button',name='資料與移轉',exact=True).click()
 with page.expect_download() as d:page.get_by_role('button',name='匯出全部資料',exact=True).click()
 d.value.save_as(str(E/'after-abrupt-before-editor.json'))
 page.get_by_role('button',name='管理書目',exact=True).click()
 page.get_by_role('button',name='編輯',exact=True).nth(8).click()
 value=page.locator('#editBookDescription').input_value()
 (E/'after-abrupt-pending.txt').write_text(value)
 original=json.loads(Path('docs/reviews/v08/ordinary-cold-180/fixtures.json').read_text())['bookshop']
 before.update({'reopenedLength':len(value),'pendingExact':value==original['body']+original['pendingSuffix'],'savedExact':value==original['body'],'browser':ctx.browser.version if ctx.browser else page.evaluate('navigator.userAgent')})
 (E/'cold-result.json').write_text(json.dumps(before,indent=2));print(json.dumps(before),flush=True)
 page.screenshot(path=str(E/'after-abrupt-editor.jpg'),quality=85)
 ctx.close()
