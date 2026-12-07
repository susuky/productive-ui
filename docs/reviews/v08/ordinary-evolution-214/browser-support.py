import http.server,threading,functools
from playwright.sync_api import sync_playwright
CHROME='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'
pw=sync_playwright().start();servers={};contexts={}
def start_server(name,port,folder):
 with socket.socket() as sock:assert sock.connect_ex(('127.0.0.1',port))!=0
 class Handler(http.server.SimpleHTTPRequestHandler):
  def log_message(self,*args):pass
 server=http.server.ThreadingHTTPServer(('127.0.0.1',port),functools.partial(Handler,directory=str(folder)))
 thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start()
 servers[name]=(server,thread,port);event('server-start',name=name,port=port,folder=str(folder))
def stop_server(name):
 server,thread,port=servers.pop(name);server.shutdown();server.server_close();thread.join(timeout=5);event('server-stop',name=name,port=port)
def browser(name,width=1440,height=900,extension=None):
 assert int(subprocess.check_output(['df','-P','/'],text=True).splitlines()[1].split()[4][:-1])<80
 args=['--no-sandbox']
 if extension:args+=['--disable-extensions-except='+str(extension),'--load-extension='+str(extension)]
 ctx=pw.chromium.launch_persistent_context(str(ART/('profile-'+name)),executable_path=CHROME,headless=True,viewport={'width':width,'height':height},accept_downloads=True,args=args)
 contexts[name]=ctx;ctx.set_default_timeout(12000)
 event('browser-start',profile=name,initialPages=[p.url for p in ctx.pages]);return ctx
def shot(page,name):
 p=EV/'screens'/(name+'.jpg');page.screenshot(path=str(p),type='jpeg',quality=85,animations='disabled')
 info=page.evaluate('''()=>({url:location.href,viewport:{width:innerWidth,height:innerHeight,dpr:devicePixelRatio},scrollWidth:document.documentElement.scrollWidth,body:document.body.innerText,controls:[...document.querySelectorAll('button,a,input,select,textarea,summary')].map(e=>({tag:e.tagName,name:e.getAttribute('aria-label'),text:e.innerText,value:e.type==='password'?'[private]':e.value,rect:{x:e.getBoundingClientRect().x,y:e.getBoundingClientRect().y,w:e.getBoundingClientRect().width,h:e.getBoundingClientRect().height}}))})''')
 (EV/'screens'/(name+'.json')).write_text(json.dumps(info,ensure_ascii=False,indent=2));event('screenshot',name=name,url=page.url);print('SHOT',name)
 return info
def choose(p,button,path):
 with p.expect_file_chooser()as fc:button.click()
 fc.value.set_files(str(path))
base=ROOT;ev=EV;art=ART;log=event
exec((ROOT/'.artifacts/ordinary-cold-211/native_helpers.py').read_text().split("pages['bookshop']")[0])
exec((ROOT/'.artifacts/ordinary-cold-211/fresh_restore.py').read_text().split('mainpages=pages')[0])
urls={k:'/'+v+'/' for k,v in paths.items()}
urls['stillwork']+='?scene=inbox&mode=after'
def open_products(ctx,port,prefix,import_files=True):
 result={}
 for key,url in urls.items():
  p=ctx.new_page();p.goto('http://127.0.0.1:'+str(port)+url,wait_until='networkidle');p.evaluate('document.fonts.ready');result[key]=p
  p.on('pageerror',lambda e,k=key:event('page-error',product=k,error=str(e)))
  p.on('dialog',lambda d:(event('native-dialog',message=d.message),d.accept()))
 return result
start_server('before',24570,ART/'before')
start_server('after',24571,ART/'after')
ctx_before=browser('before');pages_before=open_products(ctx_before,24570,'before')
pages=pages_before
for k in pages:
 import_native(k,EV/'native'/(k+'-input.json'))
 export_native(k,'before-import')
 print('IMPORTED_BEFORE',k)
print('BROWSER_SETUP_DONE')
