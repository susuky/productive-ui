from pathlib import Path
from datetime import datetime,timezone
import json,time,subprocess,sys
from playwright.sync_api import sync_playwright
R=Path("/home/nvidia/ping/productive-ui");D=R/"docs/reviews/v08/release-checks/integration-128";E=R/"evidence/v08/release-checks/integration-128"
def load_cases(path):
    return json.loads(path.read_text().strip().removeprefix("export const cases =").strip().removesuffix(";"))
before=load_cases(E/"public-preimages/docs/cases/product-data.js");after=load_cases(R/"docs/cases/product-data.js")
assert [c["id"] for c in before]==[c["id"] for c in after]
assert all(a["views"]==b["views"] for a,b in zip(before,after))
result={"startedAt":datetime.now(timezone.utc).isoformat(),"historicalViewObjectsUnchanged":True,"matchedViews":sum(len(c["views"]) for c in after),"cases":[],"comparisonRows":[]}
assert result["matchedViews"]==447
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True)
    context=browser.new_context(viewport={"width":1440,"height":960})
    page=context.new_page();errors=[];page.on("pageerror",lambda err:errors.append(str(err)))
    page.goto("http://127.0.0.1:19544/compare/",wait_until="networkidle")
    for label,score in [("Kanso actual integrated113","8.89/10"),("Training Atlas actual integrated120","94/100")]:
        link=page.get_by_role("link",name=label,exact=True)
        row=link.locator("xpath=ancestor::tr").inner_text()
        assert score in row,row
        result["comparisonRows"].append({"label":label,"row":row,"href":link.get_attribute("href")})
    for width,height in [(1440,960),(390,844)]:
        page.set_viewport_size({"width":width,"height":height})
        for product,score,review in [("atlas","94/100","atlas-cold-123"),("kanso","8.89/10","kanso-cold-118")]:
            page.goto("http://127.0.0.1:19544/cases/?case="+product+"&mode=after",wait_until="networkidle")
            page.locator("#after-image").evaluate("(e)=>e.decode()")
            page.locator("#before-image").evaluate("(e)=>e.decode()")
            page.locator("details.product-method > summary").click()
            assert score in page.locator("#review-verdict").inner_text()
            link=page.locator('a[href*="'+review+'/phase1.md"]').first
            assert link.count()==1 and link.is_visible()
            href=link.get_attribute("href")
            page.locator('button[data-mode="compare"]').click()
            page.locator("#reveal-position").focus();page.keyboard.press("ArrowRight")
            page.locator('button[data-mode="after"]').click()
            page.reload(wait_until="networkidle")
            state=page.evaluate("""()=>({selected:document.querySelector('#view-select').value,mode:document.querySelector('button[data-mode][aria-pressed=true]').dataset.mode,images:[...document.querySelectorAll('#product-shots img')].map(i=>({src:i.getAttribute('src'),loaded:i.complete&&i.naturalWidth>0})),overflow:document.documentElement.scrollWidth>innerWidth})""")
            assert not state["overflow"] and all(x["loaded"] for x in state["images"]),state
            result["cases"].append({"product":product,"viewport":{"width":width,"height":height},"score":score,"reviewLink":href,**state})
    page.goto("http://127.0.0.1:19544/reviews/v08/skill-evolution-125/material-proof/",wait_until="networkidle")
    page.evaluate("async()=>Promise.all([...document.images].map(i=>i.decode()))")
    result["servedMaterial"]=page.evaluate("()=>({images:[...document.images].map(i=>({src:i.getAttribute('src'),width:i.naturalWidth,height:i.naturalHeight})),credits:document.querySelector('footer').textContent,overflow:document.documentElement.scrollWidth>innerWidth})")
    assert [(i["width"],i["height"]) for i in result["servedMaterial"]["images"]]==[(1600,1200),(1920,1280)]
    assert not result["servedMaterial"]["overflow"]
    page.get_by_role("link",name="ATTRIBUTION.json",exact=True).click()
    assert '"MarkSweep"' in page.locator("body").inner_text() and '"Kritzolina"' in page.locator("body").inner_text()
    result["servedAttributionOpened"]=True;result["pageErrors"]=errors
    assert not errors,errors
    context.close();browser.close()
result["allBrowsersClosed"]=True;result["endedAt"]=datetime.now(timezone.utc).isoformat()
(E/"browser128.json").write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n")
print(json.dumps(result,ensure_ascii=False,indent=2))
