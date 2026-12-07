import subprocess,shutil,socket,time,datetime,secrets,re,collections
from playwright.async_api import async_playwright
R=P/'docs/reviews/v08/atlas-cold-176';RE=P/'evidence/v08/atlas-cold-176'
BASE=P/'.artifacts/release-integration-171/dist-frozen-layout'
FROZEN_SOURCE=P/'.artifacts/release-integration-171/frozen-layout-source'
S=W/'source'
for path in [E/'screens',E/'raw',E/'exports',E/'inputs',E/'inputs/original-media',S/'apps/web']:
 path.mkdir(parents=True,exist_ok=True)
for name in ['package.json','tsconfig.json']:
 shutil.copyfile(FROZEN_SOURCE/name,S/name)
for name in ['packages','node_modules','scripts','docs']:
 (S/name).symlink_to(FROZEN_SOURCE/name,target_is_directory=True)
for child in (FROZEN_SOURCE/'apps').iterdir():
 if child.name!='web':(S/'apps'/child.name).symlink_to(child,target_is_directory=True)
shutil.copytree(FROZEN_SOURCE/'apps/web/src',S/'apps/web/src')
for name in ['index.html','vite.config.ts']:shutil.copyfile(FROZEN_SOURCE/'apps/web'/name,S/'apps/web'/name)
(S/'apps/web/public').symlink_to(FROZEN_SOURCE/'apps/web/public',target_is_directory=True)
for name in ['source-online-training-atlas-8dc06af1-a4e8-430e-b78c-0c61c1061a66.atlas','source-cold-training-atlas-d1fc3690-b053-4f94-808a-c08a8a853d80.atlas']:
 shutil.copyfile(RE/'exports'/name,E/'inputs'/name)
for original in (RE/'original-media').iterdir():
 if original.is_file():shutil.copyfile(original,E/'inputs/original-media'/original.name)
shutil.copyfile(R/'compare-native.py',D/'compare-native.py')
exec(compile((D/'compare-native.py').read_text(),str(D/'compare-native.py'),'exec'),globals())
original_online=E/'inputs/source-online-training-atlas-8dc06af1-a4e8-430e-b78c-0c61c1061a66.atlas'
original_cold=E/'inputs/source-cold-training-atlas-d1fc3690-b053-4f94-808a-c08a8a853d80.atlas'
online_native=decode_native(original_online,E/'original-online-decoded')
cold_native=decode_native(original_cold,E/'original-cold-decoded')
original_records=[r['value'] for r in online_native['rows'] if r['type']=='record']
corpus=json.loads((R/'corpus.json').read_text())
different_from_actual=[]
for file in (S/'apps/web/src').rglob('*'):
 if file.is_file():
  rel=file.relative_to(S);actual=A/rel
  if not actual.exists() or file.read_bytes()!=actual.read_bytes():different_from_actual.append(str(rel))
(E/'baseline-source-map.json').write_text(json.dumps({'baseline':str(BASE),'module_scripts':re.findall(r'<script[^>]+src="([^"]+)',(BASE/'index.html').read_text()),'frozen_source':str(FROZEN_SOURCE),'frozen_frontend_files_different_from_current_actual':different_from_actual,'copied_only_frontend':True,'shared':['node_modules','packages','scripts','docs','public media'],'cold176_source':'dist-final index-B1pGGHqu.js; findings are observations, not a sealed score'},indent=2))
runtime_children={};browser_contexts={};browser_pages={}
def own_browser_pids():
 lines=subprocess.check_output(['ps','-eo','pid,ppid,args'],text=True).splitlines()
 return [line.strip() for line in lines if str(W/'profile-') in line and '--user-data-dir=' in line]
async def start_runtime(name,port,dist=BASE):
 assert port in range(24360,24364) and not port_open(port)
 base=W/('runtime-'+name);base.mkdir(mode=0o700)
 auth={'accessCode':secrets.token_urlsafe(24),'sessionSecret':secrets.token_urlsafe(32)}
 access=base/'access-private.json';access.write_text(json.dumps(auth));access.chmod(0o600)
 env={k:v for k,v in os.environ.items() if not any(x in k for x in ['DATABASE','DB_PATH','LOCAL_DB','MEDIA_DIR','BACKUP_DIR','EXPORT_DIR','APP_ORIGIN','DEV_AUTH','SESSION_SECRET'])}
 env.update(HOST='127.0.0.1',PORT=str(port),APP_ORIGIN=f'http://127.0.0.1:{port}',LOCAL_DEV_AUTH_ENABLED='true',DEV_AUTH_SECRET=auth['accessCode'],SESSION_SECRET=auth['sessionSecret'],LOCAL_DB=str(base/'atlas.sqlite'),MEDIA_DIR=str(base/'media'),BACKUP_DIR=str(base/'backups'),EXPORT_DIR=str(base/'exports'),LOCAL_WEB_DIR=str(dist),CODEX_ENABLED='false')
 out=(base/'runtime.log').open('a')
 child=subprocess.Popen(['node','--experimental-transform-types','scripts/local-server.ts'],cwd=A,env=env,stdout=out,stderr=subprocess.STDOUT)
 runtime_children[name]=(child,out,port)
 for _ in range(150):
  if port_open(port):break
  if child.poll() is not None:raise RuntimeError('Owned runtime exited; inspect its runtime log')
  await asyncio.sleep(.1)
 assert port_open(port)
 print('OWN RUNTIME',name,child.pid,port,str(dist),dfcheck()['reported_usage_percent'])
 return child
async def new_browser(name,profile=None,offline=False,viewport={'width':1440,'height':960}):
 context=await pw.chromium.launch_persistent_context(str(W/('profile-'+(profile or name))),executable_path=CHROME,headless=True,viewport=viewport,accept_downloads=True,offline=offline,args=['--no-sandbox','--disable-dev-shm-usage'])
 browser_contexts[name]=context
 pg=context.pages[0];pg.set_default_timeout(15000);browser_pages[name]=pg
 assert pg.url=='about:blank'
 print('OWN BROWSER',name,{'initial_url':pg.url,'offline_before_first_navigation':offline})
 return pg
async def login(pg,owner,runtime_name):
 await pg.locator('select').first.select_option('en')
 await pg.locator('input[name="name"]').fill(owner)
 await pg.locator('input[name="secret"]').fill(json.loads((W/('runtime-'+runtime_name)/'access-private.json').read_text())['accessCode'])
 await pg.get_by_role('button',name='Sign in',exact=True).click()
 await pg.locator('main').wait_for()
async def snap(pg,name,print_text=True):
 await pg.evaluate('new Promise(requestAnimationFrame)')
 info=await pg.evaluate("""()=>({url:location.href,title:document.title,viewport:{width:innerWidth,height:innerHeight},root:{font:getComputedStyle(document.documentElement).fontSize,zoom:getComputedStyle(document.documentElement).zoom},text:document.body.innerText,fields:[...document.querySelectorAll('input,select,textarea')].filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden').map(e=>({tag:e.tagName,type:e.type,name:e.name,aria:e.getAttribute('aria-label'),value:e.value})),buttons:[...document.querySelectorAll('button')].filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden').map(e=>({text:e.innerText,aria:e.getAttribute('aria-label'),disabled:e.disabled})),links:[...document.querySelectorAll('a')].filter(e=>e.getClientRects().length).map(e=>({text:e.innerText,href:e.getAttribute('href')})),modules:[...document.querySelectorAll('script[type=module]')].map(e=>e.src)})""")
 (E/'raw'/(name+'.json')).write_text(json.dumps(info,ensure_ascii=False,indent=2))
 await pg.screenshot(path=str(E/'screens'/(name+'.png')))
 if print_text:print('SNAP',name,info['text'][:7000],'\nFIELDS',json.dumps(info['fields'],ensure_ascii=False)[:5000])
 return info
pw=await async_playwright().start()
await start_runtime('before-source',24360)
before=await new_browser('before-source')
await before.goto('http://127.0.0.1:24360',wait_until='domcontentloaded')
await login(before,'Avery Atlas185 baseline','before-source')
await snap(before,'before-001-signed-in')
print('ORIGINAL NATIVE COUNTS',dict(collections.Counter(r['kind'] for r in original_records)))
print('FROZEN vs ACTUAL',different_from_actual)
print('PRIVATE AUTH NOT PRINTED')
