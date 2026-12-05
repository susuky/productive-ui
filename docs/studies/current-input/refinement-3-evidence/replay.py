#!/usr/bin/env python3
"""Reproduce the refinement-3 comparisons and changed-workflow checks.
Start the docs server on 5840, then: python replay.py [--base-url URL].
Requires Python Playwright and Chromium. Each run keeps its own files.
"""
import argparse, csv, datetime, io, json, pathlib, traceback
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent
CASES = {"A": "new-product", "B": "existing-product", "C": "continuation"}
LARGE = """() => {
 const nodes=[...document.querySelectorAll('*')].filter(e=>e instanceof HTMLElement);
 const sizes=nodes.map(e=>[e,getComputedStyle(e).fontSize,getComputedStyle(e).lineHeight]);
 for(const [e,size,line] of sizes){e.style.fontSize=parseFloat(size)*2+'px';if(line.endsWith('px'))e.style.lineHeight=parseFloat(line)*2+'px';}
}"""

def run(browser, base="http://127.0.0.1:5840"):
    out=ROOT/"runs"/datetime.datetime.now(datetime.timezone.utc).strftime("%Y%m%dT%H%M%SZ")
    for folder in ["screens","downloads","states"]: (out/folder).mkdir(parents=True,exist_ok=True)
    results={"started":datetime.datetime.now(datetime.timezone.utc).isoformat(),"checks":[],"measurements":{},"page_errors":[]}
    (out/"replay.py").write_text(pathlib.Path(__file__).read_text())
    contexts=[]
    def check(name, ok, detail=None):
        results["checks"].append({"name":name,"passed":bool(ok),"detail":detail})
        assert ok, name
    def open_page(key, revision=3, state=True, locale="en-US", viewport=(1440,900)):
        storage=json.loads((ROOT/"fixtures"/(key+"-initial-storage.json")).read_text()) if state else None
        context=browser.new_context(viewport={"width":viewport[0],"height":viewport[1]},accept_downloads=True,locale=locale,storage_state=storage)
        contexts.append(context);page=context.new_page();page.set_default_timeout(6000)
        page.on("pageerror",lambda e:results["page_errors"].append({"case":key,"revision":revision,"error":str(e)}))
        page.goto(base+"/studies/current-input/"+CASES[key]+"/refinement-"+str(revision)+"/app/")
        page.wait_for_timeout(220)
        return page
    def shot(p,name):
        p.wait_for_timeout(220);p.screenshot(path=str(out/"screens"/(name+".png")))
    def overflow(p):
        return p.evaluate("({width:innerWidth,scroll:document.documentElement.scrollWidth})")
    def download(p,action,name):
        with p.expect_download() as event: action()
        path=out/"downloads"/name;event.value.save_as(str(path));return path
    def storage(p,key): return p.evaluate("(key)=>JSON.parse(localStorage.getItem(key))",key)
    def save_state(p,name): p.context.storage_state(path=str(out/"states"/(name+".json")))
    try:
        # Same persisted personal work and viewports, no data reduction.
        for rev in [2,3]:
            a=open_page("A",rev);a.locator("#allNotes").click()
            for w,h in [(1440,900),(390,664),(320,568)]:
                a.set_viewport_size({"width":w,"height":h});a.evaluate("scrollTo(0,0)")
                shot(a,f"A-r{rev}-list-{w}");check(f"A r{rev} {w} has no horizontal overflow",overflow(a)["scroll"]<=w)
            a.set_viewport_size({"width":390,"height":400});a.locator("#newNote").click()
            a.locator("[name=bean]").fill("週六晨光・阿里山")
            shot(a,f"A-r{rev}-capture-short")
            a.set_viewport_size({"width":390,"height":664});a.evaluate(LARGE)
            a.set_viewport_size({"width":390,"height":400});a.locator(".form-body").evaluate("e=>e.scrollTop=0")
            shot(a,f"A-r{rev}-date-200")
            results["measurements"][f"A-r{rev}-date"]=a.locator("[name=date]").evaluate("(e)=>({width:e.getBoundingClientRect().width,font:getComputedStyle(e).fontSize,value:e.value})")

            b=open_page("B",rev);b.locator("[data-filter=active]").click();b.locator("[data-id=REL-107]").click()
            shot(b,f"B-r{rev}-selected-desktop")
            rows=b.locator(".release-row").evaluate_all("(es)=>es.filter(e=>{const r=e.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight}).length")
            results["measurements"][f"B-r{rev}-desktop"]={"fully_visible_rows":rows,"columns":b.locator(".workspace").evaluate("e=>getComputedStyle(e).gridTemplateColumns")}
            check(f"B r{rev} preserves 8 complete desktop rows",rows==8)
            b.set_viewport_size({"width":390,"height":664});shot(b,f"B-r{rev}-selected-phone")
            b.locator("#back").click();b.evaluate("scrollTo(0,0)");shot(b,f"B-r{rev}-queue-phone")
            rows=b.locator(".release-row").evaluate_all("(es)=>es.filter(e=>{const r=e.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight}).length")
            results["measurements"][f"B-r{rev}-phone"]={"fully_visible_rows":rows}
            check(f"B r{rev} preserves 5 complete phone rows",rows>=5)

            c=open_page("C",rev);c.evaluate("scrollTo(0,0)");shot(c,f"C-r{rev}-desktop")
            c.set_viewport_size({"width":320,"height":568});c.evaluate("scrollTo(0,0)");shot(c,f"C-r{rev}-phone-320")
            c.set_viewport_size({"width":390,"height":400});c.locator("[data-edit=s2]").click();c.evaluate(LARGE)
            shot(c,f"C-r{rev}-editor-short-200-top")
            band=c.locator(".editor-scroll" if rev==3 else "#editor .form-body")
            results["measurements"][f"C-r{rev}-editor"]=band.evaluate("e=>({height:e.clientHeight,scrollHeight:e.scrollHeight})")
            band.evaluate("e=>e.scrollTop=160");shot(c,f"C-r{rev}-editor-short-200-scrolled")
            for selector in ["#cancel-edit","#session-form button[type=submit]"]:
                box=c.locator(selector).bounding_box();check(f"C r{rev} {selector} remains reachable",box["y"]>=0 and box["y"]+box["height"]<=400)
            if rev==3:
                c.locator("#session-form button[type=submit]").click()
                check("C enlarged short editor saves",not c.locator("#editor").is_visible())

        # A: quick capture first; optional values survive edit/reload/export.
        a=open_page("A");a.set_viewport_size({"width":390,"height":664})
        original=storage(a,"aftertaste.notes.v1")
        long_note=next(n for n in original if n.get("origin") and n.get("dose"))
        a.locator("#newNote").click()
        check("A optional bean and recipe fields start collapsed",not a.locator("#recipeFields").evaluate("e=>e.open"))
        check("A tasting note precedes optional fields",a.locator("#noteForm [name]").evaluate_all("(es)=>es.findIndex(e=>e.name==='notes')<es.findIndex(e=>e.name==='origin')"))
        a.locator("[name=bean]").fill("週末短記・蘋果香");a.locator("[name=notes]").fill("一杯就記下。\n放涼後像蘋果汁。")
        a.locator("#saveNote").click();a.reload()
        notes=storage(a,"aftertaste.notes.v1");new=next(n for n in notes if n["bean"]=="週末短記・蘋果香")
        check("A quick capture persists notes and count",len(notes)==len(original)+1 and "蘋果汁" in new["notes"])
        a.locator(".mobile-back").click();a.locator("#allNotes").click();a.locator("[data-open='"+long_note["id"]+"']").click()
        a.locator("[data-edit]").first.click()
        check("A existing optional metadata opens on edit",a.locator("#recipeFields").evaluate("e=>e.open"))
        for key in ["origin","roaster","method","dose","water","grind"]:
            check("A retains existing "+key,a.locator("[name="+key+"]").input_value()==str(long_note.get(key,"")))
        a.locator("[name=notes]").fill(long_note["notes"]+"\nR3: cooling sweetness retained.")
        a.locator("#saveNote").click();a.reload()
        a.locator("[data-favorite]").click();a.locator("[data-archive]").click();a.locator("[data-status-action]").click()
        check("A archive Undo restores the edited note",any(n["id"]==long_note["id"] and not n["archived"] for n in storage(a,"aftertaste.notes.v1")))
        a.locator("#dataMenu summary").click()
        export=download(a,lambda:a.locator("#exportNotes").click(),"A-personal-notes.json")
        check("A export contains saved long and short notes",len(json.loads(export.read_text())["notes"])==len(original)+1)
        save_state(a,"A-operated")
        clean=open_page("A",state=False);clean.locator("[data-favorite]").click()
        changed=storage(clean,"aftertaste.notes.v1")[0]
        check("A example favorite change keeps original sample flag for migration test",changed["sample"])
        personal={"notes":original}
        clean.locator("#importFile").set_input_files({"name":"personal.json","mimeType":"application/json","buffer":json.dumps(personal,ensure_ascii=False).encode()})
        clean.wait_for_function("(count)=>JSON.parse(localStorage.getItem('aftertaste.notes.v1')).length===count",arg=len(original)+1)
        merged=storage(clean,"aftertaste.notes.v1")
        check("A import retires only untouched samples",len(merged)==len(original)+1 and next(n for n in merged if n["id"]==changed["id"])==changed)
        shot(clean,"A-import-retains-changed-example")
        clean.locator("[data-status-action]").click()
        check("A restore examples keeps imported personal work",len(storage(clean,"aftertaste.notes.v1"))==len(original)+6)
        clean.locator("#importFile").set_input_files({"name":"personal.json","mimeType":"application/json","buffer":json.dumps(personal,ensure_ascii=False).encode()})
        clean.wait_for_function("(count)=>JSON.parse(localStorage.getItem('aftertaste.notes.v1')).length===count",arg=len(original)+1)
        clean.reload();check("A reimport is stable after reload",len(storage(clean,"aftertaste.notes.v1"))==len(original)+1)
        save_state(clean,"A-imported")

        # B: migrate a real r2 pending assignment, then use both autosave entry points.
        old=open_page("B",2);old.locator("[data-filter=active]").click();old.locator("[data-id=REL-107]").click()
        old.locator("#owner").select_option("Mina")
        pending_view=old.evaluate("sessionStorage.getItem('release-queue-view')")
        b=open_page("B");b.evaluate("(value)=>sessionStorage.setItem('release-queue-view',value)",pending_view);b.reload()
        check("B r2 pending owner remains visible",b.locator("#owner").input_value()=="Mina" and b.locator("#save").is_visible() and "Unsaved" in b.locator("#save-state").inner_text())
        shot(b,"B-migrated-pending");b.locator("#save").click();b.reload()
        check("B migrated assignment saves and reloads",next(x for x in storage(b,"release-queue") if x["id"]=="REL-107")["owner"]=="Mina")
        b.locator("#owner").select_option("Alex")
        check("B detail selection saves immediately",next(x for x in storage(b,"release-queue") if x["id"]=="REL-107")["owner"]=="Alex")
        b.locator("[data-owner-id=REL-107]").select_option("Nora")
        check("B list selection uses same save rule",b.locator("#owner").input_value()=="Nora" and not b.locator("#save").is_visible())
        b.locator("#search").fill("Billing");b.locator("[data-id=REL-107]").click()
        b.evaluate("()=>{window.restoreSetItem=Storage.prototype.setItem;Storage.prototype.setItem=function(){throw new DOMException('Full','QuotaExceededError')};}")
        b.locator("#owner").select_option("Mina")
        check("B failed assignment remains recoverable",b.locator("#save").inner_text()=="Retry" and b.locator("#owner").input_value()=="Mina")
        b.locator("#export").click()
        check("B singular pending export copy",b.locator("#export-summary").inner_text().startswith("1 release in this view."))
        shot(b,"B-singular-export-recovery")
        b.evaluate("()=>{Storage.prototype.setItem=window.restoreSetItem;}")
        export=download(b,lambda:b.locator("#confirm-export").click(),"B-filtered-release.csv")
        csv_rows=list(csv.DictReader(io.StringIO(export.read_text())))
        check("B recovery export contains saved selected owner",len(csv_rows)==1 and csv_rows[0]["owner"]=="Mina")
        b.reload();check("B recovered owner survives reload",b.locator("#owner").input_value()=="Mina")
        b.locator("#archive").click();b.locator("#undo").click()
        check("B archive Undo preserves all 8 releases",len([x for x in storage(b,"release-queue") if x["status"]!="archived"])==8)
        b.locator("#search").fill("unmatched-r3-query");check("B empty-search recovery works",b.locator("#clear").is_visible());b.locator("#clear").click()
        save_state(b,"B-operated")

        # C: unfinished values, native time entry, locale display, and both exports.
        c=open_page("C");c.set_viewport_size({"width":390,"height":664});c.locator("[data-edit=s2]").click()
        c.locator("#edit-session-name").click();c.locator("#title").fill("Clothes worth keeping — December mends")
        c.locator("#notes").fill("Keep 2 sewing machines ready.\nMarta: buttons; Elliot: zips.\nBring spare bobbins.")
        c.locator("#end").fill("");c.locator("#cancel-edit").click();c.reload()
        check("C unfinished name is not prematurely saved","December mends" not in c.locator("[data-id=s2] h3").inner_text())
        c.locator("[data-edit=s2]").click()
        check("C unfinished values resume after reload",c.locator("#end").input_value()=="" and "December mends" in c.locator("#title").input_value())
        c.locator("#end").fill("11:30");c.locator("#session-form button[type=submit]").click();c.reload()
        saved=storage(c,"mend-saturday-plan-v1")
        check("C completed draft saves", "December mends" in c.locator("[data-id=s2] h3").inner_text())
        c.locator("[data-edit=s2]").click();c.locator("#volunteer-options input[value=p1]").check()
        check("C native-time conflict offers a concrete available slot",c.locator("#use-slot").is_visible())
        c.locator("#use-slot").click();times=[c.locator("#start").input_value(),c.locator("#end").input_value()]
        c.locator("#session-form button[type=submit]").click();c.reload()
        check("C moved times remain canonical after reload",all(len(t)==5 and t[2]==":" for t in times))
        c.locator(".export summary").click()
        export=download(c,lambda:c.locator("#export-csv").click(),"C-rota.csv")
        csv_rows=list(csv.DictReader(io.StringIO(export.read_text(encoding="utf-8-sig"))))
        row=next(x for x in csv_rows if "December mends" in x["Session"])
        check("C CSV preserves six sessions and canonical entered times",len(csv_rows)==6 and [row["Start"],row["End"]]==times and "\n" in row["Notes"])
        if not c.locator("#export-html").is_visible():c.locator(".export summary").click()
        html=download(c,lambda:c.locator("#export-html").click(),"C-rota.html")
        check("C HTML contains edited title and notes","December mends" in html.read_text() and "spare bobbins" in html.read_text())
        export_page=c.context.new_page();export_page.set_viewport_size({"width":390,"height":664});export_page.goto(html.as_uri());shot(export_page,"C-exported-html-phone")
        c.locator("#undo").click();c.reload()
        check("C Undo keeps prior saved title","December mends" in c.locator("[data-id=s2] h3").inner_text())
        save_state(c,"C-operated")
        for locale in ["en-US","en-GB"]:
            p=open_page("C",locale=locale,viewport=(320,568));p.evaluate("scrollTo(0,0)");shot(p,"C-clock-"+locale)
            first=p.locator(".session .time").first.inner_text()
            check("C clock follows "+locale,("AM" in first) if locale=="en-US" else ("AM" not in first and "9:30" in first))
            p.locator("[data-edit=s5]").click();shot(p,"C-native-editor-"+locale)
            check("C localized editor retains HH:mm values",p.locator("#start").input_value()=="13:30")
            p.locator("#cancel-edit").click();p.evaluate(LARGE);p.evaluate("scrollTo(0,0)");shot(p,"C-clock-200-"+locale)
            check("C enlarged "+locale+" has no horizontal overflow",overflow(p)["scroll"]<=320)
            check("C enlarged time never overlaps session title",p.locator(".session").evaluate_all("(es)=>es.every(e=>{const time=e.querySelector('.time').getBoundingClientRect(),title=e.querySelector('.session-info').getBoundingClientRect();return time.right<=title.left||time.bottom<=title.top})"))
            if locale=="en-US":check("C enlarged period text is 24px or larger",p.locator(".day-period").first.evaluate("e=>parseFloat(getComputedStyle(e).fontSize)>=24"))

        check("No application page errors",not results["page_errors"],results["page_errors"])
        results["outcome"]="passed"
    except Exception:
        results["outcome"]="failed";results["exception"]=traceback.format_exc()
        raise
    finally:
        results["finished"]=datetime.datetime.now(datetime.timezone.utc).isoformat()
        (out/"results.json").write_text(json.dumps(results,ensure_ascii=False,indent=2))
        for context in contexts:context.close()
        print("REPLAY_RESULT",out,results["outcome"],len(results["checks"]),flush=True)
    return out,results

if __name__=="__main__":
    args=argparse.ArgumentParser();args.add_argument("--base-url",default="http://127.0.0.1:5840");options=args.parse_args()
    with sync_playwright() as pw:
        browser=pw.chromium.launch(headless=True,args=["--no-sandbox"])
        try:run(browser,options.base_url.rstrip("/"))
        finally:browser.close()
