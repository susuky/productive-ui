from pathlib import Path
import json,os,subprocess,sys,time,traceback,shutil
from playwright.sync_api import sync_playwright
R=Path('/home/nvidia/ping/productive-ui');D=R/'docs/reviews/v08/atlas-evolution-167';E=R/'evidence/v08/atlas-evolution-167';W=R/'.artifacts/atlas-evolution-167'
assert shutil.disk_usage('/').used/shutil.disk_usage('/').total<.80
runtime=R/'.artifacts/atlas-evolution-153/runtime'
children={};contexts={};pages={};pw=sync_playwright().start()
def launch(name,port,build):
 base=W/('runtime-'+name);base.mkdir(exist_ok=True)
 env={k:v for k,v in os.environ.items() if not any(x in k for x in ['DATABASE','DB_PATH','LOCAL_DB','MEDIA_DIR','BACKUP_DIR','EXPORT_DIR','APP_ORIGIN','DEV_AUTH','SESSION_SECRET'])}
 env.update(HOST='127.0.0.1',PORT=str(port),APP_ORIGIN=f'http://127.0.0.1:{port}',LOCAL_DEV_AUTH_ENABLED='true',DEV_AUTH_SECRET='atlas167-fixture-login',SESSION_SECRET='atlas167-fixture-session-secret-32-characters-long',LOCAL_DB=str(base/'atlas.sqlite'),MEDIA_DIR=str(base/'media'),BACKUP_DIR=str(base/'backups'),EXPORT_DIR=str(base/'exports'),LOCAL_WEB_DIR=str(build),CODEX_ENABLED='false')
 log=(E/(name+'-runtime.log')).open('w');proc=subprocess.Popen(['node','--experimental-transform-types','scripts/local-server.ts'],cwd=runtime,env=env,stdout=log,stderr=subprocess.STDOUT);children[name]=(proc,log)
 context=pw.chromium.launch_persistent_context(str(W/('profile-'+name)),executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,viewport={'width':1440,'height':960},accept_downloads=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 contexts[name]=context;page=context.pages[0];pages[name]=page
 for i in range(40):
  try:page.goto(f'http://127.0.0.1:{port}/',wait_until='domcontentloaded');break
  except Exception:time.sleep(.25)
 return page

def snap(page,name):
 data=page.evaluate("() => ({url:location.href,text:document.body.innerText,fields:[...document.querySelectorAll('input,select,textarea')].filter(e=>e.getBoundingClientRect().width).map(e=>({tag:e.tagName,type:e.type,name:e.name,aria:e.getAttribute('aria-label'),value:e.value})),buttons:[...document.querySelectorAll('button')].filter(e=>e.getBoundingClientRect().width).map(e=>({text:e.innerText,aria:e.getAttribute('aria-label'),disabled:e.disabled}))})")
 (E/'raw'/(name+'.json')).write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n');print(json.dumps(data,ensure_ascii=False),flush=True);return data

def login(page,name):
 page.locator('select').first.select_option('en');page.locator('input[name=name]').fill(name);page.locator('input[name=secret]').fill('atlas167-fixture-login');page.get_by_role('button',name='Sign in',exact=True).click();page.locator('main').wait_for();page.wait_for_timeout(800)

def cleanup():
 for c in contexts.values():
  try:c.close()
  except:pass
 for p,l in children.values():
  p.terminate()
  try:p.wait(timeout=8)
  except: p.kill();p.wait()
  l.close()
 pw.stop()

print('READY atlas167',flush=True)
for line in sys.stdin:
 try:
  request=json.loads(line);rid=request['id'];code=request['code']
  with (E/'driver-requests.jsonl').open('a') as f:f.write(json.dumps(request,ensure_ascii=False)+'\n')
  print('BEGIN '+rid,flush=True);exec(compile(code,'request-'+rid,'exec'),globals());print('DONE '+rid,flush=True)
 except Exception as e:
  detail={'request':rid,'type':type(e).__name__,'message':str(e),'traceback':traceback.format_exc()}
  with (E/'driver-errors.jsonl').open('a') as f:f.write(json.dumps(detail,ensure_ascii=False)+'\n')
  print('ERROR '+json.dumps(detail,ensure_ascii=False),flush=True)
cleanup()
