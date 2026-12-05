import os, sys, json, time, traceback, subprocess, socket, signal, contextlib, io
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path("/home/nvidia/ping/productive-ui")
E=ROOT/"evidence/v08/daily-cold-23-followup"
D=ROOT/"docs/reviews/v08/daily-cold-23-followup"
P=E/"private"
P.mkdir(parents=True,exist_ok=True)
D.mkdir(parents=True,exist_ok=True)
INPUT=json.loads((ROOT/"evidence/v08/daily-cold-23/original-inputs.json").read_text())
owned=[]
contexts=[]
pw=None
browser=None
def emit(value):
    print(json.dumps(value,ensure_ascii=False,default=str),flush=True)
def record(value):
    with (E/"actions.jsonl").open("a") as f:f.write(json.dumps(value,ensure_ascii=False,default=str)+"\n")
def shot(page,name):
    page.screenshot(path=str(D/(name+".png")),full_page=False)
    return str(D/(name+".png"))
def inspect(page):
    return {"url":page.url,"text":page.locator("body").inner_text()[:20000],"inputs":page.locator("input,textarea").evaluate_all("(es)=>es.map(e=>({tag:e.tagName,type:e.type,placeholder:e.placeholder,value:e.value,label:e.getAttribute('aria-label'),name:e.name}))"),"buttons":page.get_by_role("button").evaluate_all("(es)=>es.map(e=>({text:e.innerText,label:e.getAttribute('aria-label'),title:e.title,disabled:e.disabled}))")}
def start(argv,cwd,env,logname):
    f=(P/logname).open("w")
    p=subprocess.Popen(argv,cwd=str(cwd),env=env,stdout=f,stderr=subprocess.STDOUT)
    owned.append((p,f,argv[0]))
    return p.pid
def freeport(port):
    with socket.socket() as s:
        try:s.bind(("127.0.0.1",port));return True
        except OSError:return False
def shutdown():
    global browser,pw
    for c in contexts:
        try:c.close()
        except Exception:pass
    if browser:
        try:browser.close()
        except Exception:pass
    if pw:
        try:pw.stop()
        except Exception:pass
    stopped=[]
    for p,f,name in reversed(owned):
        if p.poll() is None:
            p.terminate()
            try:p.wait(timeout=8)
            except subprocess.TimeoutExpired:p.kill();p.wait(timeout=5)
        stopped.append({"pid":p.pid,"executable":name,"returncode":p.returncode})
        f.close()
    (E/"cleanup.json").write_text(json.dumps({"owned":stopped,"ports":{str(p):freeport(p) for p in [6551,6552,6553,6554]}},indent=2)+"\n")
    return stopped
emit({"worker":"ready","pid":os.getpid(),"cwd":str(ROOT),"ports":{str(p):freeport(p) for p in [6551,6552,6553,6554]}})
try:
    for line in sys.stdin:
        try:r=json.loads(line)
        except Exception:emit({"invalid_command":True});continue
        if r.get("shutdown"):
            emit({"shutdown":shutdown()});break
        t=time.time()
        try:
            exec(compile(r["code"],"<daily23-followup-"+r.get("label","command")+">","exec"),globals())
            result={"label":r.get("label"),"outcome":"passed","time":time.time(),"duration":time.time()-t}
        except Exception as exc:
            result={"label":r.get("label"),"outcome":"failed","time":time.time(),"duration":time.time()-t,"error":str(exc),"traceback":traceback.format_exc()}
        record(result);emit(result)
finally:
    shutdown()
