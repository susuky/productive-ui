import asyncio, json, os, sys, tempfile, socket, subprocess, time, traceback, datetime, pathlib
from playwright.async_api import async_playwright
ROOT=pathlib.Path("/home/nvidia/ping/productive-ui")
E=ROOT/"evidence/v08/daily-and-mature-cold-18"
E.mkdir(parents=True,exist_ok=True)
PRIVATE=pathlib.Path(tempfile.mkdtemp(prefix="daily-and-mature-cold-18-"))
servers=[]; logs=[]; contexts=[]
def port():
    with socket.socket() as s:
        s.bind(("127.0.0.1",0)); return s.getsockname()[1]
def start(argv,cwd,env,name):
    log=open(PRIVATE/(name+".log"),"w"); logs.append(log)
    p=subprocess.Popen(argv,cwd=cwd,env={**os.environ,**env},stdout=log,stderr=subprocess.STDOUT)
    servers.append(p); return p
async def ready(url):
    import urllib.request
    for i in range(120):
        try:
            await asyncio.to_thread(urllib.request.urlopen,url,timeout=2); return
        except Exception: await asyncio.sleep(.5)
    raise RuntimeError("Fixture did not become ready: "+url)
async def snap(name,page,full=False):
    await page.screenshot(path=str(E/(name+".png")),full_page=full,animations="disabled")
    return {"screenshot":str(E/(name+".png")),"url":page.url,"text":(await page.locator("body").inner_text())[:22000],"controls":await page.locator("input,textarea,select,button,[role=button],a").evaluate_all("(els)=>els.filter(e=>e.getClientRects().length).map(e=>({tag:e.tagName,role:e.getAttribute('role'),type:e.getAttribute('type'),label:e.getAttribute('aria-label'),placeholder:e.getAttribute('placeholder'),title:e.getAttribute('title'),text:e.innerText?.slice(0,180),value:e.value})).slice(0,140)")}
async def double_fonts(page,name):
    samples=await page.evaluate("""() => {
      const all=Array.from(document.querySelectorAll('*')).filter(e=>e.getClientRects().length);
      const snap=all.map((e,i)=>{const s=getComputedStyle(e);return {i,tag:e.tagName,text:e.textContent?.slice(0,100),fontSize:s.fontSize,lineHeight:s.lineHeight,style:e.getAttribute('style')}}); 
      all.forEach((e,i)=>{const s=snap[i];e.style.setProperty('font-size',(parseFloat(s.fontSize)*2)+'px','important'); if(s.lineHeight!=='normal')e.style.setProperty('line-height',(parseFloat(s.lineHeight)*2)+'px','important');});
      return snap;
    }""")
    (E/(name+"-computed-fonts.json")).write_text(json.dumps(samples,indent=2))
    return {"sampleCount":len(samples),"first":samples[:10]}
async def main():
    ap=port(); kp=port(); pp=port()
    start(["node","--experimental-transform-types","scripts/local-server.ts"],"/home/nvidia/ping/training-atlas",{"HOST":"127.0.0.1","PORT":str(ap),"LOCAL_DB":str(PRIVATE/"atlas.sqlite"),"LOCAL_WEB_DIR":"/tmp/atlas-v08/dist-iteration18-final","LOCAL_DEV_AUTH_ENABLED":"true","DEV_AUTH_SECRET":os.urandom(24).hex(),"CODEX_ENABLED":"false"},"atlas")
    start(["node",str(ROOT/"docs/cases/products/kanso/v08/iteration-13/fixture.mjs")],str(ROOT),{"KANSO_V08_DIST":"/tmp/kanso-v08/dist-iteration17-final","KANSO_V08_DATA":str(PRIVATE/"kanso"),"KANSO_V08_PORT":str(kp),"KANSO_V08_PREVIEW":str(pp),"KANSO_V12_CANVAS":str(ROOT/"docs/cases/products/kanso/v08/iteration-15/fixture-canvas.json")},"kanso")
    await asyncio.gather(ready(f"http://127.0.0.1:{ap}/"),ready(f"http://127.0.0.1:{kp}/"))
    fixture=subprocess.run(["/home/nvidia/miniforge3/bin/python",str(ROOT/"docs/cases/products/atlas/v08/iteration-15/fresh-fixture.py"),str(PRIVATE/"atlas")],env={**os.environ,"ATLAS_TEST_URL":f"http://127.0.0.1:{ap}"},capture_output=True,text=True)
    (PRIVATE/"fixture.log").write_text(fixture.stdout+fixture.stderr)
    if fixture.returncode: raise RuntimeError("Fixture setup failed, see private log")
    setup=json.loads((PRIVATE/"atlas/setup.json").read_text())
    pw=await async_playwright().start()
    browser=await pw.chromium.launch(channel="chrome",headless=True)
    common={"viewport":{"width":1440,"height":900},"accept_downloads":True,"service_workers":"allow"}
    ac=await browser.new_context(**common,storage_state=setup["state"]); contexts.append(ac)
    atlas=await ac.new_page()
    fixed=datetime.datetime.fromisoformat(setup["at"].replace("Z","+00:00")) if isinstance(setup["at"],str) else setup["at"]
    await atlas.clock.install(time=fixed)
    kc=await browser.new_context(**common); contexts.append(kc); kanso=await kc.new_page()
    sc=await browser.new_context(**common); contexts.append(sc); squoosh=await sc.new_page()
    dc=await browser.new_context(**common); contexts.append(dc); diagram=await dc.new_page()
    urls={"atlas":setup["baseUrl"],"kanso":f"http://127.0.0.1:{kp}/","squoosh":"http://127.0.0.1:5954/","diagram":"http://127.0.0.1:5840/studies/editable-diagram/refinement-3/output/"}
    metadata={"urls":urls,"fixedClock":setup["at"],"ownedServerPids":[p.pid for p in servers],"normalPortsPreserved":[3001,3015,4310,5840,5944,5954],"fixtureSources":{"atlas":"/tmp/atlas-v08/dist-iteration18-final","kanso":"/tmp/kanso-v08/dist-iteration17-final"}}
    (E/"runtime.json").write_text(json.dumps(metadata,indent=2))
    await asyncio.gather(*[p.goto(urls[n],wait_until="domcontentloaded") for n,p in [("atlas",atlas),("kanso",kanso),("squoosh",squoosh),("diagram",diagram)]])
    ns={**globals(),**locals()}
    print(json.dumps({"ready":True,**metadata}),flush=True)
    try:
        while True:
            line=await asyncio.to_thread(sys.stdin.readline)
            if not line: break
            try:
                cmd=json.loads(line)
                if cmd.get("close"): break
                code=cmd["code"]
                record={"time":datetime.datetime.now(datetime.timezone.utc).isoformat(),"label":cmd.get("label"),"code":code}
                try:
                    wrapped="async def _op():\n"+"\n".join("    "+x for x in code.splitlines())
                    exec(wrapped,ns); result=await ns["_op"]()
                    record["result"]=result
                    print(json.dumps({"label":cmd.get("label"),"result":result},default=str),flush=True)
                except Exception as ex:
                    record["error"]=traceback.format_exc()
                    print(json.dumps({"label":cmd.get("label"),"error":record["error"]}),flush=True)
                with (E/"operations.jsonl").open("a") as f: f.write(json.dumps(record,default=str)+"\n")
            except Exception:
                print(traceback.format_exc(),flush=True)
    finally:
        for context in contexts: await context.close()
        await browser.close(); await pw.stop()
        for p in servers:
            p.terminate()
        results=[]
        for p in servers:
            try: p.wait(timeout=10)
            except subprocess.TimeoutExpired: p.kill(); p.wait(timeout=10)
            results.append({"pid":p.pid,"exitCode":p.returncode})
        for log in logs: log.close()
        (E/"cleanup.json").write_text(json.dumps({"ownedServers":results,"contextsClosed":len(contexts),"browserClosed":True,"normalPortsPreserved":[3001,3015,4310,5840,5944,5954]},indent=2))
        print(json.dumps({"closed":True,"ownedServers":results}),flush=True)
asyncio.run(main())
