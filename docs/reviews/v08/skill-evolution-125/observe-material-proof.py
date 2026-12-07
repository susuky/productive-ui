from pathlib import Path
import json,time,traceback
from datetime import datetime,timezone
from playwright.sync_api import sync_playwright
repo=Path("/home/nvidia/ping/productive-ui")
D=repo/"docs/reviews/v08/skill-evolution-125"
E=repo/"evidence/v08/skill-evolution-125"
proof=D/"material-proof"
result={"startedAt":datetime.now(timezone.utc).isoformat(),"kind":"portable local material/crop proof","webOfflineCacheClaim":False,"views":[]}
with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True)
    context=browser.new_context(viewport={"width":1440,"height":960},device_scale_factor=1)
    page=context.new_page(); errors=[];external=[]
    page.on("pageerror",lambda err:errors.append(str(err)))
    page.on("request",lambda req:external.append(req.url) if req.url.startswith(("https:","http:")) else None)
    for width,height in [(1440,960),(390,844),(320,568)]:
        page.set_viewport_size({"width":width,"height":height})
        page.goto((proof/"index.html").as_uri(),wait_until="load")
        page.evaluate("async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode()))}")
        measurement=page.evaluate("""()=>({viewport:{width:innerWidth,height:innerHeight},documentWidth:document.documentElement.scrollWidth,images:[...document.images].map(i=>({src:i.getAttribute('src'),complete:i.complete,naturalWidth:i.naturalWidth,naturalHeight:i.naturalHeight,width:i.getBoundingClientRect().width,height:i.getBoundingClientRect().height,fit:getComputedStyle(i).objectFit,position:getComputedStyle(i).objectPosition,alt:i.alt})),links:[...document.querySelectorAll('figcaption a')].map(a=>({label:a.textContent,href:a.href})),credits:document.querySelector('footer').textContent})""")
        assert measurement["documentWidth"]<=width,measurement
        assert [(i["naturalWidth"],i["naturalHeight"]) for i in measurement["images"]]==[(1600,1200),(1920,1280)]
        assert all(i["complete"] and i["alt"] for i in measurement["images"])
        assert "CC BY-SA 4.0" in measurement["credits"]
        name=f"material-{width}x{height}.jpg"
        page.screenshot(path=str(E/name),type="jpeg",quality=78,full_page=True)
        assert (E/name).stat().st_size<1048576
        measurement["screenshot"]="evidence/v08/skill-evolution-125/"+name
        result["views"].append(measurement)
    page.keyboard.press("Tab")
    focused=page.evaluate("()=>({label:document.activeElement.textContent,href:document.activeElement.getAttribute('href')})")
    assert focused["href"]=="#credits",focused
    page.keyboard.press("Enter");page.wait_for_timeout(100)
    assert page.url.endswith("#credits")
    result["keyboardCreditsAnchor"]=focused
    result["normalErrors"]=errors;result["normalExternalRequests"]=external
    assert not errors and not external
    context.close();browser.close()
    result["entireNormalBrowserClosed"]=True
    browser=pw.chromium.launch(headless=True)
    context=browser.new_context(viewport={"width":390,"height":844},device_scale_factor=1,offline=True)
    page=context.new_page();offlineErrors=[];offlineExternal=[]
    page.on("pageerror",lambda err:offlineErrors.append(str(err)))
    page.on("request",lambda req:offlineExternal.append(req.url) if req.url.startswith(("https:","http:")) else None)
    result["offlineBeforeFirstNavigation"]={"url":page.url,"online":page.evaluate("navigator.onLine")}
    assert page.url=="about:blank" and not page.evaluate("navigator.onLine")
    page.goto((proof/"index.html").as_uri(),wait_until="load")
    page.evaluate("async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode()))}")
    result["offlineImages"]=page.evaluate("()=>[...document.images].map(i=>({src:i.getAttribute('src'),complete:i.complete,width:i.naturalWidth,height:i.naturalHeight}))")
    assert all(i["complete"] for i in result["offlineImages"])
    assert [(i["width"],i["height"]) for i in result["offlineImages"]]==[(1600,1200),(1920,1280)]
    assert page.get_by_role("link",name="ATTRIBUTION.json",exact=True).count()==1
    result["offlineErrors"]=offlineErrors;result["offlineExternalRequests"]=offlineExternal
    assert not offlineErrors and not offlineExternal
    context.close();browser.close()
result["allBrowsersClosed"]=True
result["copiedAttributionExactlyMatchesNativeKit"]=((proof/"ATTRIBUTION.json").read_bytes()==(repo/".artifacts/skill-evolution-125/live-media/ATTRIBUTION.json").read_bytes())
assert result["copiedAttributionExactlyMatchesNativeKit"]
result["endedAt"]=datetime.now(timezone.utc).isoformat()
(E/"material-browser.json").write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n")
print(json.dumps(result,ensure_ascii=False,indent=2))
