assert all(p.poll()==0 for p,f,name in owned if "build-v3" in name or name=="atlas-typecheck-v2")
service_configs=[]
for p,f,name in services:
 env={key:value for raw in Path(f"/proc/{p.pid}/environ").read_bytes().split(b"\0") if raw for key,value in [raw.decode().split("=",1)]}
 cwd=Path(f"/proc/{p.pid}/cwd").resolve()
 if "LOCAL_WEB_DIR" in env:env["LOCAL_WEB_DIR"]="/tmp/atlas-v08/dist-iteration24-candidate-final"
 if "KANSO_V08_DIST" in env:env["KANSO_V08_DIST"]="/tmp/kanso-v08/dist-iteration23-candidate-final"
 service_configs.append((p.args,cwd,env,name))
for context in contexts:context.close()
contexts.clear()
print({"stoppedPreviousOwnFixtures":stop_services()})
for args,cwd,env,name in service_configs:
 start(args,cwd,env,name.replace(".log","")+"-final.log");services.append(owned[-1])
for port in [6551,6552]:
 for attempt in range(60):
  try:
   with urllib.request.urlopen(f"http://127.0.0.1:{port}/",timeout=1) as response:
    if response.status==200:break
  except Exception:time.sleep(.1)
 else:raise RuntimeError("Final fixture not ready")
ca=browser.new_context(viewport={"width":1440,"height":900},accept_downloads=True);ck=browser.new_context(viewport={"width":1440,"height":900},accept_downloads=True)
contexts.extend([ca,ck]);a=ca.new_page();k=ck.new_page();a.set_default_timeout(7000);k.set_default_timeout(7000)
a.goto("http://127.0.0.1:6551");a.get_by_label("帳號",exact=False).fill(SETUP["name"]);a.get_by_label("密碼",exact=False).fill(SETUP["secret"]);a.get_by_role("button",name="登入",exact=True).click();a.wait_for_timeout(1500)
k.goto("http://127.0.0.1:6552/?view=home");k.wait_for_timeout(600)
print({"finalServicePIDs":[p.pid for p,f,name in services],"recovery":a.locator('[data-overview-metric="recovery"]').inner_text(),"workout":a.locator(".today-workout").evaluate("e=>({title:e.querySelector('h2').textContent,height:e.getBoundingClientRect().height})"),"kansoAudit":k.evaluate(audit_function,{})})
shot(a,"final-atlas-home-short-1440x900");shot(k,"final-kanso-home-1440x900")
