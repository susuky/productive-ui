"""Replay the changed public study/gallery controls against the running docs preview."""
from pathlib import Path
from datetime import datetime, timezone
import asyncio, json
from playwright.async_api import async_playwright

OUT = Path(__file__).resolve().parent
BASE = "http://127.0.0.1:5840"
failures, checks, page_errors = [], [], []

def check(ok, label, details=None):
    checks.append({"ok": bool(ok), "label": label, "details": details})
    if not ok:
        failures.append(label)

async def decode(page, selector):
    return await page.locator(selector).evaluate("""async el => {
      try { await el.decode(); } catch (error) { return {loaded:false,src:el.getAttribute('src'),error:String(error)}; }
      return {loaded:el.complete && el.naturalWidth>0,src:el.getAttribute('src'),width:el.naturalWidth,height:el.naturalHeight};
    }""")

async def main():
    OUT.mkdir(parents=True, exist_ok=True)
    async with async_playwright() as p:
        browser = await p.chromium.launch(channel="chrome", headless=True)
        for width,height in [(1440,900),(390,640),(320,568)]:
            context = await browser.new_context(viewport={"width":width,"height":height})
            page = await context.new_page()
            page.on("pageerror", lambda error: page_errors.append(str(error)))
            for product in ["atlas","kanso"]:
                await page.goto(BASE+"/cases/?case="+product,wait_until="networkidle")
                await page.evaluate("document.fonts.ready")
                expected = {"atlas":("today-16" if width>700 else "recovery-axis-16"),
                            "kanso":("drawing-tools-14" if width>700 else "read-card-14")}[product]
                check(await page.locator("#view-select").input_value()==expected,f"{product} {width}: current default")
                image = await decode(page, "#after-image")
                check(image["loaded"],f"{product} {width}: actual after image",image)
                check(await page.evaluate("document.documentElement.scrollWidth<=innerWidth"),f"{product} {width}: no horizontal overflow")
                await page.screenshot(path=str(OUT/f"{product}-{width}.png"))
            await context.close()

        context = await browser.new_context(viewport={"width":1440,"height":900})
        page=await context.new_page()
        page.on("pageerror",lambda error:page_errors.append(str(error)))
        for product,views in {
          "atlas":["today-16","diary-16","recovery-axis-16"],
          "kanso":["read-card-14","deep-return-14","drawing-tools-14","object-actions-14"]
        }.items():
            await page.goto(BASE+"/cases/?case="+product,wait_until="networkidle")
            for view in views:
                await page.locator("#view-select").select_option(view)
                for phase in ["before","after"]:
                    await page.locator("button[data-mode="+phase+"]").click()
                    image=await decode(page,"#"+phase+"-image")
                    check(image["loaded"],f"{product} {view}: {phase} image",image)
                revision=await page.locator("#revisions").inner_text()
                check("Before revision" in revision and "After revision" in revision,
                      f"{product} {view}: pair-specific revision",revision)
                await page.locator("button[data-mode=compare]").click()
                await page.locator("#reveal-position").focus()
                await page.locator("#reveal-position").press("ArrowRight")
                check(await page.locator("#reveal-position").input_value()!="50",f"{product} {view}: keyboard comparison")
                check(await page.locator("#reveal-control").is_visible(),f"{product} {view}: comparison control")
        await page.goto(BASE+"/cases/?case=atlas&view=saved-workout-15",wait_until="networkidle")
        old_revision=await page.locator("#revisions").inner_text()
        check("Original project baseline" in old_revision and "Iteration record" in old_revision,
              "Historical view identifies its baseline record accurately",old_revision)

        await page.goto(BASE+"/studies/squoosh/",wait_until="networkidle")
        choices=await page.locator("#study-viewport option").evaluate_all("els=>els.map(e=>e.value)")
        check(len(choices)==10,"Squoosh: all ten captured viewport/text states are selectable",choices)
        for choice in choices:
            await page.locator("#study-viewport").select_option(choice)
            for phase in ["before","refined"]:
                await page.locator("button[data-phase="+phase+"]").click()
                image=await decode(page,"#study-image")
                check(image["loaded"],f"Squoosh {choice}: {phase} capture",image)
        await page.set_viewport_size({"width":320,"height":568})
        await page.locator("#study-viewport").select_option("short-200")
        await page.locator("button[data-phase=refined]").click()
        await decode(page,"#study-image")
        check(await page.evaluate("document.documentElement.scrollWidth<=innerWidth"),"Squoosh selector: no overflow at320")
        await page.screenshot(path=str(OUT/"squoosh-study-320.png"))
        await page.reload(wait_until="networkidle")
        check(await page.locator("#study-viewport").input_value()=="short-200","Squoosh state survives URL reload")
        check(await page.locator("button[data-phase=refined]").get_attribute("aria-pressed")=="true","Squoosh selected version survives reload")

        await page.goto(BASE+"/studies/editable-diagram/",wait_until="networkidle")
        check(await page.locator(".ref-actions a.primary").get_attribute("href")=="refinement-1/output/","Diagram: current preview entry")
        check((await decode(page,".diagram-figure img"))["loaded"],"Diagram: current standalone SVG")
        for a in await page.locator(".ref-actions a[download]").all():
            href=await a.get_attribute("href")
            response=await context.request.get(BASE+"/studies/editable-diagram/"+href)
            check(response.status==200 and len(await response.body())>0,"Diagram download: "+href)
        check(await page.evaluate("document.documentElement.scrollWidth<=innerWidth"),"Diagram study: no overflow at320")
        await page.screenshot(path=str(OUT/"diagram-study-320.png"))
        await context.close()
        await browser.close()
    result={"observedAt":datetime.now(timezone.utc).isoformat(),"origin":BASE,"checks":checks,"failures":failures,"pageErrors":page_errors}
    (OUT/"interaction-checks.json").write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n")
    print(json.dumps({"checks":len(checks),"failures":failures,"pageErrors":page_errors},ensure_ascii=False))
    raise SystemExit(1 if failures or page_errors else 0)

asyncio.run(main())
