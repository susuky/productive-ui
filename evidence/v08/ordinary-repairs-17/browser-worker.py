import sys,json,time,traceback,os
from pathlib import Path
from datetime import datetime,timezone
from playwright.sync_api import sync_playwright
BASE=Path("/home/nvidia/ping/productive-ui")
E=BASE/"evidence/v08/ordinary-repairs-17"
E.mkdir(parents=True,exist_ok=True)
R=BASE/"docs/reviews/v08/ordinary-repairs-17"
R.mkdir(parents=True,exist_ok=True)
pw=sync_playwright().start()
browser=pw.chromium.launch(headless=True,args=["--no-sandbox"])
contexts={}
pages={}
errors=[]
downloads=[]
def now(): return datetime.now(timezone.utc).isoformat()
def new(name,url,w=1440,h=1000):
 c=browser.new_context(viewport={"width":w,"height":h},accept_downloads=True)
 p=c.new_page()
 p.set_default_timeout(6000)
 p.on("pageerror",lambda error: errors.append({"product":name,"time":now(),"error":str(error)}))
 contexts[name]=c
 pages[name]=p
 p.goto(url,wait_until="networkidle")
 return p
def snap(name,p=None,full=True):
 p=p or page
 p.screenshot(path=str(E/(name+".png")),full_page=full)
 data={"at":now(),"url":p.url,"viewport":p.viewport_size,"text":p.locator("body").inner_text()}
 (E/(name+".json")).write_text(json.dumps(data,ensure_ascii=False,indent=2))
 print(json.dumps({"screenshot":str(E/(name+".png")),**data},ensure_ascii=False))
def dom(p=None):
 p=p or page
 print(p.locator("body").aria_snapshot())
def download_click(locator,name,p=None):
 p=p or page
 with p.expect_download() as d: locator.click()
 d=d.value
 dest=E/name
 d.save_as(str(dest))
 print(json.dumps({"download_name":d.suggested_filename,"saved":str(dest),"bytes":dest.stat().st_size,"content":dest.read_text()[:20000]},ensure_ascii=False))
 downloads.append({"file":str(dest),"suggested_filename":d.suggested_filename})
def double_fonts(p=None):
 p=p or page
 p.wait_for_timeout(350)
 return p.evaluate("""() => { const nodes=[...document.querySelectorAll('*')]; const values=nodes.map(el=>[el,parseFloat(getComputedStyle(el).fontSize)]); values.forEach(([el,n])=>el.style.setProperty('font-size',(n*2)+'px','important')); return {count:values.length, sizes:values.filter(([el])=>['H1','BUTTON','INPUT','TEXTAREA'].includes(el.tagName)).slice(0,40).map(([el,n])=>({tag:el.tagName,text:(el.innerText||el.getAttribute('aria-label')||'').slice(0,60),before:n,after:parseFloat(getComputedStyle(el).fontSize)}))}; }""")
print(json.dumps({"ready":True,"at":now()}),flush=True)
for line in sys.stdin:
 try:
  cmd=json.loads(line)
  if cmd.get("close"):
   for c in contexts.values(): c.close()
   browser.close();pw.stop()
   print(json.dumps({"closed":True,"at":now()}),flush=True)
   break
  code=cmd["code"]
  with (E/"commands.jsonl").open("a") as f:f.write(json.dumps({"at":now(),"label":cmd.get("label"),"code":code},ensure_ascii=False)+"\n")
  print("BEGIN "+str(cmd.get("label")),flush=True)
  exec(code,globals())
  print("END "+str(cmd.get("label")),flush=True)
 except Exception as ex:
  trace=traceback.format_exc()
  with (E/"failed-probes.jsonl").open("a") as f:f.write(json.dumps({"at":now(),"label":cmd.get("label"),"error":trace},ensure_ascii=False)+"\n")
  print(trace,flush=True)
