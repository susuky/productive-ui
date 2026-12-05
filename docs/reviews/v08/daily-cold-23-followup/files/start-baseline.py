import urllib.request
SETUP=json.loads((oldE/"private/atlas-account/setup.json").read_text())
services=[]
def start_stage(stage,atlas_dist,kanso_dist):
 global services
 data=P/stage;data.mkdir()
 shutil.copy2(oldE/"private/atlas.sqlite",data/"atlas.sqlite")
 shutil.copytree(oldE/"private/kanso",data/"kanso")
 env=dict(os.environ,HOST="127.0.0.1",PORT="6551",LOCAL_DB=str(data/"atlas.sqlite"),LOCAL_WEB_DIR=atlas_dist,LOCAL_DEV_AUTH_ENABLED="true",DEV_AUTH_SECRET=SETUP["secret"],CODEX_ENABLED="false")
 start(["node","--experimental-transform-types","scripts/local-server.ts"],ATLAS_BASE,env,stage+"-atlas.log");services.append(owned[-1])
 env=dict(os.environ,KANSO_V08_DIST=kanso_dist,KANSO_V08_DATA=str(data/"kanso"),KANSO_V08_PORT="6552",KANSO_V08_PREVIEW="6553",KANSO_V12_CANVAS=str(ROOT/"docs/cases/products/kanso/v08/iteration-15/fixture-canvas.json"))
 start(["node",str(ROOT/"docs/cases/products/kanso/v08/iteration-13/fixture.mjs")],ROOT,env,stage+"-kanso.log");services.append(owned[-1])
 for port in [6551,6552]:
  for attempt in range(80):
   try:
    with urllib.request.urlopen(f"http://127.0.0.1:{port}/",timeout=1) as response:
     if response.status==200:break
   except Exception:time.sleep(.15)
  else:raise RuntimeError("Fixture did not start: "+str(port))
 print("STAGE_READY",stage,[(p.pid,p.poll()) for p,f,name in services])
def stop_services():
 global services
 stopped=[]
 for p,f,name in services:
  if p.poll() is None:p.terminate();p.wait(timeout=8)
  stopped.append({"pid":p.pid,"exit":p.returncode});f.flush()
 services=[];return stopped
start_stage("baseline","/tmp/atlas-v08/dist-iteration24-baseline","/tmp/kanso-v08/dist-iteration23-baseline")
pw=sync_playwright().start();browser=pw.chromium.launch(headless=True)
ca=browser.new_context(viewport={"width":1440,"height":900});contexts.append(ca);a=ca.new_page()
a.goto("http://127.0.0.1:6551/");a.get_by_label("帳號",exact=True).fill(SETUP["name"]);a.get_by_label("密碼",exact=True).fill(SETUP["secret"]);a.get_by_role("button",name="登入",exact=True).click()
a.wait_for_timeout(2400);shot(a,"before-atlas-home-1440x900")
atlas_url="http://127.0.0.1:6551/#/train?session=fb571ff1-c8a7-4e34-a487-36d92ea7c49a"
a.goto(atlas_url);a.wait_for_timeout(800);shot(a,"before-atlas-recorded-1440x900")
ck=browser.new_context(viewport={"width":1440,"height":900},permissions=["clipboard-read","clipboard-write"]);contexts.append(ck);k=ck.new_page()
kanso_url="http://127.0.0.1:6552/?note=f5a5563d-30ba-4c6a-8310-e6b8763939db"
k.goto(kanso_url);k.wait_for_timeout(1600)
print("BASELINE_PAGES",{"atlas":a.url,"atlas_add_visible":a.get_by_role("button",name="新增組",exact=True).is_visible(),"kanso":k.url,"kanso_titles":k.get_by_role("textbox",name="筆記標題").count()})
print("FONT_AUDIT_SOURCE",(oldE/"final-font-audit-v3.py").read_text()[:4200])
print("MEASURE_SOURCE",(ROOT/"skills/productive-ui/scripts/measure-workspace.mjs").read_text()[:900])
