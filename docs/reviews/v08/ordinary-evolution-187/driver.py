from pathlib import Path
import sys,json,time,datetime,traceback,os,subprocess,socket,threading,http.server,contextlib,shutil,base64
from playwright.sync_api import sync_playwright
R=Path('/home/nvidia/ping/productive-ui');D=R/'docs/reviews/v08/ordinary-evolution-187';E=R/'evidence/v08/ordinary-evolution-187';W=R/'.artifacts/ordinary-evolution-187'
def stamp():return datetime.datetime.now(datetime.timezone.utc).isoformat()
def capacity():
    text=subprocess.check_output(['df','-P','/'],text=True)
    assert int(text.splitlines()[-1].split()[-2].strip('%'))<80,text
    return text
def port_open(port):
    with socket.socket() as s:s.settimeout(.15);return s.connect_ex(('127.0.0.1',port))==0
initial={'at':stamp(),'df':capacity(),'ports':{str(p):port_open(p) for p in [24394,24395,19544]}}
assert not initial['ports']['24394'] and not initial['ports']['24395'],initial
D.mkdir(parents=True,exist_ok=True);E.mkdir(parents=True,exist_ok=True);W.mkdir(parents=True,exist_ok=True)
(E/'initial-environment.json').write_text(json.dumps(initial,indent=2)+'\n')
pw=sync_playwright().start();contexts=[];server=None;server_thread=None;server_log=(E/'server.log').open('a')
class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs):super().__init__(*args,directory=str(R/'docs'),**kwargs)
    def log_message(self,fmt,*args):server_log.write(stamp()+' '+fmt%args+'\n');server_log.flush()
def start_server():
    global server,server_thread
    assert server is None
    server=http.server.ThreadingHTTPServer(('127.0.0.1',24395),Handler)
    server_thread=threading.Thread(target=server.serve_forever,daemon=True);server_thread.start()
def stop_server():
    global server,server_thread
    if server:
        server.shutdown();server.server_close();server_thread.join(3);server=None;server_thread=None
def new_context(name,width=1440,height=1000):
    profile=W/'profiles'/name
    c=pw.chromium.launch_persistent_context(str(profile),executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,viewport={'width':width,'height':height},accept_downloads=True,args=['--no-sandbox','--disable-dev-shm-usage'])
    contexts.append(c);return c
def close_context(c):
    c.close()
    if c in contexts:contexts.remove(c)
def save_json(path,value):
    p=E/path;p.parent.mkdir(parents=True,exist_ok=True);p.write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n');return str(p.relative_to(R))
def log_event(kind,**data):
    with (E/'events.jsonl').open('a') as f:f.write(json.dumps({'at':stamp(),'kind':kind,**data},ensure_ascii=False)+'\n')
print(json.dumps({'ready':True,'task':'187','initial':initial}),flush=True)
try:
    for line in sys.stdin:
        if not line.strip():continue
        item=json.loads(line)
        with (E/'commands.jsonl').open('a') as f:f.write(json.dumps({'at':stamp(),**item},ensure_ascii=False)+'\n')
        if item.get('op')=='close':
            for c in list(contexts):close_context(c)
            stop_server();print(json.dumps({'closed':True,'at':stamp()}),flush=True);break
        try:
            result=None
            exec(compile(item['code'],item.get('name','187-command'),'exec'),globals())
            log_event('command-complete',name=item.get('name'),result=result)
            print(json.dumps({'name':item.get('name'),'ok':True,'result':result},ensure_ascii=False,default=str),flush=True)
        except Exception:
            error=traceback.format_exc();log_event('command-failed',name=item.get('name'),traceback=error)
            print(json.dumps({'name':item.get('name'),'ok':False,'traceback':error},ensure_ascii=False),flush=True)
finally:
    for c in list(contexts):
        try:close_context(c)
        except Exception:pass
    stop_server();pw.stop();server_log.close()
