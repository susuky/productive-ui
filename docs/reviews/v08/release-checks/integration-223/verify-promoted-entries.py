#!/usr/bin/env python3
"""Operate the promoted entries and their actual offline asset paths."""
import asyncio, functools, json, os, shutil, subprocess, threading, traceback
from datetime import datetime, timezone
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.async_api import async_playwright

ROOT=Path("/home/nvidia/ping/productive-ui")
OUT=ROOT/"evidence/v08/release-checks/integration-223/publication-browser"
WORK=ROOT/".artifacts/release-integration-223"
PROFILE=WORK/"publication-profile"
CHROME="/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome"
NODE="/home/nvidia/.nvm/versions/node/v24.15.0/bin/node"
CONFIG=json.loads((ROOT/"docs/reviews/v08/publication-evolution-223/publication-inputs.json").read_text())
OUT.mkdir(parents=True,exist_ok=True)
(OUT/"screens").mkdir(exist_ok=True)
assert not PROFILE.exists(), "Use a new owned profile"
PROFILE.mkdir(parents=True)
class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Handler,directory=str(ROOT/"docs")))
thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start()
origin=f"http://127.0.0.1:{server.server_port}"
report={"at":datetime.now(timezone.utc).isoformat(),"complete":False,"source":"promoted ordinary214 / publication223","routes":[],"syntax":[],"cold":[],"failures":[],"gallery":[]}
def save():
    (OUT/"verification.json").write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n")
def owned():
    result=[]
    for p in Path("/proc").iterdir():
        if not p.name.isdigit(): continue
        try: cmd=(p/"cmdline").read_bytes().replace(b"\0",b" ").decode(errors="replace")
        except (OSError,PermissionError):continue
        if str(PROFILE) in cmd: result.append(int(p.name))
    return result
async def ready(page, product):
    selector={"stillwork":".app-shell","bookshop":"#main","photography":"#home-view","morrow":"#job-form","frame":"main"}[product]
    await page.locator(selector).wait_for(state="visible")
    await page.evaluate("async()=>{await document.fonts.ready;await Promise.all([...document.images].filter(i=>{const r=i.getBoundingClientRect();return r.width&&r.height&&r.top<innerHeight&&r.bottom>0}).map(i=>i.decode().catch(()=>{})))}")
async def warm(page):
    await page.evaluate("async()=>{await navigator.serviceWorker.ready;}")
    await page.reload(wait_until="load")
    await page.wait_for_function("navigator.serviceWorker.controller !== null")
async def main():
    context=None
    try:
        applied=json.loads((ROOT/"evidence/v08/publication-evolution-223/applied.json").read_text())
        for item in applied["files"]:
            if item["path"].endswith(".js"):
                r=subprocess.run([NODE,"--check",str(ROOT/item["path"])],capture_output=True,text=True)
                report["syntax"].append({"path":item["path"],"exitCode":r.returncode,"output":r.stdout+r.stderr})
                assert r.returncode==0,item["path"]
        routes=[]
        for product in CONFIG["products"]:
            if product["canonicalDir"]:
                routes.append({"product":product["id"],"kind":"stable","path":product["canonicalDir"][5:]+"/","cache":product["canonicalCache"]})
            routes.append({"product":product["id"],"kind":"archive","path":product["archiveDir"][5:]+"/","cache":product["archiveCache"]})
        async with async_playwright() as p:
            context=await p.chromium.launch_persistent_context(str(PROFILE),executable_path=CHROME,headless=True,viewport={"width":1440,"height":900},reduced_motion="reduce",accept_downloads=True,args=["--no-sandbox","--disable-dev-shm-usage"])
            errors=[]
            context.on("page",lambda page:page.on("pageerror",lambda e:errors.append(str(e))))
            for route in routes:
                page=await context.new_page()
                page.set_default_timeout(15000)
                url=origin+"/"+route["path"]
                await page.goto(url,wait_until="load")
                await ready(page,route["product"])
                if route["product"]=="stillwork" and route["kind"]=="stable":
                    await page.locator(".demo-options>summary").click()
                    async with page.expect_file_chooser() as chooser:
                        await page.locator("#import-workspace").click()
                    await (await chooser.value).set_files(str(ROOT/"scripts/fixtures/stillwork-workspace.json"))
                    await page.locator("#confirm-notes-import").click()
                    await page.locator("#notes-import-dialog").wait_for(state="hidden")
                    await page.locator("[data-ticket]").first.wait_for(state="visible")
                await warm(page)
                await ready(page,route["product"])
                for width,height in [(1440,900),(320,740)]:
                    await page.set_viewport_size({"width":width,"height":height})
                    await ready(page,route["product"])
                    state=await page.evaluate("""()=>({title:document.title,overflow:document.documentElement.scrollWidth>innerWidth+1,missingVisibleImages:[...document.images].filter(i=>{const r=i.getBoundingClientRect();return r.width&&r.height&&r.top<innerHeight&&r.bottom>0&&(!i.complete||!i.naturalWidth)}).map(i=>i.getAttribute('src')),styles:[...document.styleSheets].map(s=>s.href).filter(Boolean),cacheKeys:null})""")
                    shot=f"{route['product']}-{route['kind']}-{width}.jpg"
                    await page.screenshot(path=str(OUT/"screens"/shot),type="jpeg",quality=88,full_page=False)
                    report["routes"].append({**route,"width":width,"height":height,"screenshot":"screens/"+shot,**state})
                    assert not state["overflow"],(route,"overflow")
                    assert not state["missingVisibleImages"],(route,state["missingVisibleImages"])
                    chosen=route["kind"]=="stable" or route["product"]=="bookshop"
                    if chosen and width==1440:
                        report["gallery"].append({"product":route["product"],"source":"screens/"+shot,"dataset":"existing repository Stillwork native workspace fixture" if route["product"]=="stillwork" else "normal fresh entry with the product's shipped content"})
                keys=await page.evaluate("caches.keys()")
                assert route["cache"] in keys,(route,keys)
                await page.close()
                save()
            page=await context.new_page();await page.goto(origin+"/"+routes[0]["path"])
            report["warmedCacheKeys"]=await page.evaluate("caches.keys()")
            assert {r["cache"] for r in routes}.issubset(set(report["warmedCacheKeys"]))
            report["pageErrors"]=errors
            assert errors==[],errors
            report["ownedBrowserBeforeClose"]=owned()
            await context.close();context=None
            assert owned()==[],owned()
            server.shutdown();server.server_close();thread.join(5)
            report["serverClosed"]=not thread.is_alive()
            assert report["serverClosed"]
            context=await p.chromium.launch_persistent_context(str(PROFILE),executable_path=CHROME,headless=True,viewport={"width":1440,"height":900},reduced_motion="reduce",args=["--no-sandbox","--disable-dev-shm-usage"])
            await context.set_offline(True)
            for route in routes:
                page=await context.new_page();page.set_default_timeout(15000)
                await page.goto(origin+"/"+route["path"],wait_until="load")
                await ready(page,route["product"])
                state=await page.evaluate("()=>({title:document.title,styles:[...document.styleSheets].map(s=>s.href).filter(Boolean),controlled:!!navigator.serviceWorker.controller})")
                assert state["controlled"]
                if route["product"]=="frame":assert any("style.css?v=214" in x for x in state["styles"])
                if route["product"]=="stillwork":assert any("refinement-214.css" in x for x in state["styles"])
                if route["product"]=="photography":assert any("studio.css?v=214" in x for x in state["styles"])
                report["cold"].append({**route,**state,"offline":True,"serverStopped":True})
                await page.close();save()
            await context.close();context=None
            report["ownedBrowserAfterClose"]=owned()
            assert not report["ownedBrowserAfterClose"]
        report["complete"]=True
    except Exception:
        report["failures"].append(traceback.format_exc())
        raise
    finally:
        if context:
            try:await context.close()
            except Exception:pass
        if thread.is_alive():server.shutdown();server.server_close();thread.join(5)
        report["finishedAt"]=datetime.now(timezone.utc).isoformat()
        report["ownedBrowserAfterClose"]=owned()
        save()
        if not report["ownedBrowserAfterClose"]:
            shutil.rmtree(PROFILE)
        print(json.dumps({"complete":report["complete"],"routes":len(report["routes"]),"cold":len(report["cold"]),"syntax":len(report["syntax"]),"failures":report["failures"]},ensure_ascii=False))
asyncio.run(main())
