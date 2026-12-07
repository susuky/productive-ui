from playwright.sync_api import sync_playwright
import socket,re,shutil
CHROME='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'
HELPER=ROOT/'docs/reviews/v08/atlas-evolution-185/start-neutral-runtime.py'
pw=sync_playwright().start();servers={};contexts={}
for p in ['screens','native','originals','references']:(EV/p).mkdir(exist_ok=True)
def start_server(name,port,dist):
 with socket.socket() as sock:assert sock.connect_ex(('127.0.0.1',port))!=0,'Port already in use'
 log=(ART/(name+'-supervisor.log')).open('a')
 env=dict(os.environ);env['PATH']='/home/nvidia/.nvm/versions/node/v24.15.0/bin:'+env['PATH']
 p=subprocess.Popen(['python3',str(HELPER),'--dist',str(dist),'--state',str(ART/name),'--port',str(port),'--backend-root','/home/nvidia/ping/training-atlas'],stdout=log,stderr=subprocess.STDOUT,env=env)
 servers[name]=p
 for _ in range(100):
  with socket.socket() as sock:
   if sock.connect_ex(('127.0.0.1',port))==0:break
  time.sleep(.1)
 event('server-start',name=name,port=port,pid=p.pid,dist=str(dist));print('SERVER',name,p.pid)
def stop_server(name):
 p=servers[name]
 if p.poll() is None:p.terminate();p.wait(timeout=15)
 event('server-stop',name=name,returncode=p.returncode);print('STOPPED',name)
def browser(name,width=1440,height=900):
 disk=subprocess.check_output(['df','-P','/'],text=True);assert int(disk.splitlines()[1].split()[4][:-1])<80
 c=pw.chromium.launch_persistent_context(str(ART/('profile-'+name)),executable_path=CHROME,headless=True,viewport={'width':width,'height':height},accept_downloads=True,args=['--no-sandbox'])
 contexts[name]=c;c.set_default_timeout(10000);p=c.pages[0]
 p.on('pageerror',lambda err:event('pageerror',profile=name,error=str(err)))
 event('browser-start',profile=name,viewport={'width':width,'height':height});return c,p
def shot(name,p=None,full=False):
 p=p or page
 p.screenshot(path=str(EV/'screens'/(name+'.png')),full_page=full,animations='disabled')
 info=p.evaluate('''() => ({url:location.href,viewport:{width:innerWidth,height:innerHeight},scroll:{width:document.documentElement.scrollWidth,height:document.documentElement.scrollHeight},rootFont:getComputedStyle(document.documentElement).fontSize,controls:[...document.querySelectorAll('button,input,textarea,select,a,summary')].map(e=>({tag:e.tagName,role:e.getAttribute('role'),text:(e.innerText||'').slice(0,180),label:e.getAttribute('aria-label'),placeholder:e.getAttribute('placeholder'),type:e.type,value:e.type==='password'?'[private]':e.value,disabled:e.disabled,rect:{x:e.getBoundingClientRect().x,y:e.getBoundingClientRect().y,w:e.getBoundingClientRect().width,h:e.getBoundingClientRect().height}})),body:document.body.innerText})''')
 (EV/'screens'/(name+'.json')).write_text(json.dumps(info,ensure_ascii=False,indent=2));event('screenshot',name=name,url=info['url'],viewport=info['viewport'],scroll=info['scroll']);print('SHOT',name,info['viewport'],info['scroll'])
def ui(p=None):
 p=p or page;print(p.locator('body').inner_text()[:16000]);print('CONTROLS',p.locator('input,select,textarea').evaluate_all("els=>els.map(e=>({tag:e.tagName,type:e.type,name:e.name,label:e.getAttribute('aria-label'),placeholder:e.placeholder,value:e.type==='password'?'[private]':e.value}))"))
def close_browser(name):
 contexts[name].close();event('browser-stop',profile=name)
