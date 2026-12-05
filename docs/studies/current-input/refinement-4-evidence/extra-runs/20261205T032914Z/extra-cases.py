#!/usr/bin/env python3
"""R4 findings replay. Run with the existing docs server on port 5840."""
import csv,datetime,html,io,json,pathlib,traceback
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parent
CASES={"A":"new-product","B":"existing-product","C":"continuation"}
LARGE="""() => {const sizes=[...document.querySelectorAll('*')].filter(e=>e instanceof HTMLElement).map(e=>[e,getComputedStyle(e).fontSize,getComputedStyle(e).lineHeight]);for(const [e,size,line] of sizes){e.style.fontSize=parseFloat(size)*2+'px';if(line.endsWith('px'))e.style.lineHeight=parseFloat(line)*2+'px';}}"""
FAULT="""() => {window.__failWrites=true;const original=Storage.prototype.setItem;Storage.prototype.setItem=function(...args){if(window.__failWrites)throw new DOMException('Full','QuotaExceededError');return original.apply(this,args)}}"""
def run(browser,base="http://127.0.0.1:5840"):
    out=ROOT/"extra-runs"/datetime.datetime.now(datetime.timezone.utc).strftime("%Y%m%dT%H%M%SZ")
    for part in ["screens","downloads"]: (out/part).mkdir(parents=True,exist_ok=True)
    (out/"extra-cases.py").write_text(pathlib.Path(__file__).read_text())
    result={"started":datetime.datetime.now(datetime.timezone.utc).isoformat(),"checks":[],"measurements":{},"page_errors":[]}
    contexts=[]
    def check(name,ok,detail=None):
        result["checks"].append({"name":name,"passed":bool(ok),"detail":detail})
        assert ok,name
    def page(key,rev=4,viewport=(1440,900),storage=None):
        context=browser.new_context(viewport={"width":viewport[0],"height":viewport[1]},accept_downloads=True,storage_state=storage)
        contexts.append(context);p=context.new_page();p.set_default_timeout(7000)
        p.on("pageerror",lambda e:result["page_errors"].append({"app":key,"revision":rev,"error":str(e)}))
        p.goto(base+"/studies/current-input/"+CASES[key]+"/refinement-"+str(rev)+"/app/",wait_until="networkidle")
        p.wait_for_timeout(650);return p
    def shot(p,name):
        p.wait_for_timeout(600);p.screenshot(path=str(out/"screens"/(name+".png")))
    def download(p,action,name):
        with p.expect_download() as event:action()
        target=out/"downloads"/name;event.value.save_as(str(target));return target
    def csv_data(path):
        reader=csv.DictReader(io.StringIO(path.read_text(encoding="utf-8-sig")));rows=list(reader);return reader.fieldnames,rows
    def no_overflow(p):return p.evaluate("document.documentElement.scrollWidth<=innerWidth")
    try:
        data=json.loads((ROOT/"fixtures/A-user-notes.json").read_text())
        own=next(n for n in data["notes"] if "雨天" in n["bean"])
        stored={"cookies":[],"origins":[{"origin":base,"localStorage":[{"name":"aftertaste.notes.v1","value":json.dumps(data["notes"],ensure_ascii=False)}]}]}
        a3=page("A",3,(390,664),stored);a4=page("A",4,(390,664),stored)
        check("A phone entry has no unopened selection",a4.locator(".note.active,.note[aria-current=true]").count()==0)
        for rev,p in [(3,a3),(4,a4)]:
            p.locator('[data-open="'+own["id"]+'"]').click();shot(p,f"A-r{rev}-long-phone")
            result["measurements"][f"A-r{rev}-repeat"]=p.locator("[data-repeat]").bounding_box()
        repeat=a4.locator("[data-repeat]").bounding_box()
        check("A repeat action is fully in the first 390x664 long-note view",repeat["y"]>=0 and repeat["y"]+repeat["height"]<=664,repeat)
        check("A full tasting text remains available",own["notes"] in a4.locator(".tasting-note").inner_text())
        a4.set_viewport_size({"width":320,"height":568});shot(a4,"A-r4-long-320")
        check("A long detail fits 320px",no_overflow(a4))
        a3.locator("[data-edit]").first.click()
        continued=own["notes"]+"\n下次帶去辦公室，再確認冷掉後的甜感。"
        a3.locator("[name=notes]").fill(continued);a3.locator("#saveNote").click();a3.reload(wait_until="networkidle")
        a3.goto(base+"/studies/current-input/new-product/refinement-4/app/",wait_until="networkidle")
        a3.locator('[data-open="'+own["id"]+'"]').click()
        check("A R3-entered text and recipe continue in R4",continued in a3.locator(".tasting-note").inner_text() and "1 : 15" in a3.locator(".ratio").inner_text())
        top=a3.locator("#journal").bounding_box()["y"];header=a3.locator(".app-header").bounding_box()["height"]
        a3.locator("#dataMenu summary").click()
        exported=download(a3,lambda:a3.locator("#exportNotes").click(),"A-continued.json")
        check("A export feedback keeps workspace and header height",a3.locator("#journal").bounding_box()["y"]==top and a3.locator(".app-header").bounding_box()["height"]==header and a3.locator("#exportFeedback").is_visible())
        check("A actual export keeps entered work",next(n for n in json.loads(exported.read_text())["notes"] if n["id"]==own["id"])["notes"]==continued)
        shot(a3,"A-r4-export-feedback")
        a3.locator("[data-repeat]").click()
        check("A nearby repeat keeps recipe and starts new tasting",a3.locator("[name=dose]").input_value()=="20" and a3.locator("[name=notes]").input_value()=="")
        a3.locator("[name=bean]").fill("返程前的一杯・雨後烏龍")
        a3.locator("[name=notes]").fill("入口有烏龍茶香，放涼後像熟蘋果。下次保留這個配方。")
        a3.evaluate(FAULT);a3.locator("#saveNote").click()
        check("A failed save retains text with an explicit retry",not a3.locator("#formStatus").is_hidden() and "沒有儲存成功" in a3.locator("#formStatus").inner_text() and a3.locator("[name=bean]").input_value()=="返程前的一杯・雨後烏龍")
        shot(a3,"A-r4-save-failure")
        a3.evaluate("window.__failWrites=false");a3.locator("#saveNote").click();a3.reload(wait_until="networkidle")
        check("A successful retry survives reload","返程前的一杯" in a3.locator("body").inner_text())
        a4.set_viewport_size({"width":390,"height":400});a4.locator("[data-edit]").first.click();a4.evaluate(LARGE);shot(a4,"A-r4-short-200")
        body=a4.locator(".form-body").bounding_box();foot=a4.locator(".dialog-footer").bounding_box()
        check("A 200% short editor keeps at least 230px for fields and reachable actions",body["height"]>=230 and foot["y"]+foot["height"]<=400 and no_overflow(a4),{"body":body,"footer":foot})
        a4.locator("#saveNote").click();check("A 200% short editor saves",not a4.locator("#noteDialog").is_visible())

        b=page("B")
        b.locator("[data-owner-id=REL-107]").select_option("Mina");b.locator("[data-filter=blocked]").click()
        path=download(b,lambda:b.locator("#export").click(),"B-filtered.csv");fields,rows=csv_data(path)
        check("B current filtered export remains 3 rows and 6 columns",fields==["id","title","service","owner","status","notes"] and len(rows)==3 and next(x for x in rows if x["id"]=="REL-107")["owner"]=="Mina")
        summary=b.locator("#export-options summary");summary.focus();b.keyboard.press("Enter")
        check("B alternate export menu opens by keyboard",b.locator("#export-original").is_visible())
        b.keyboard.press("Tab")
        path=download(b,lambda:b.keyboard.press("Enter"),"B-original-format.csv");fields,rows=csv_data(path)
        check("B original export preserves all 8 records and original ordered 5 columns",fields==["id","title","service","owner","status"] and len(rows)==8 and next(x for x in rows if x["id"]=="REL-107")["owner"]=="Mina")
        failures={}
        for rev in [3,4]:
            p=page("B",rev);p.evaluate(FAULT);p.locator("[data-owner-id=REL-108]").select_option("Alex");shot(p,f"B-r{rev}-assignment-failure")
            owner=p.locator("[data-owner-id=REL-108]").bounding_box();retry=p.locator("[data-retry-id=REL-108]").bounding_box()
            result["measurements"][f"B-r{rev}-retry"]={"owner":owner,"retry":retry}
            failures[rev]=p
        p=failures[4];owner=p.locator("[data-owner-id=REL-108]").bounding_box();retry=p.locator("[data-retry-id=REL-108]").bounding_box()
        check("B inline Retry is aligned with the failed owner",abs((owner["x"]+owner["width"])-(retry["x"]+retry["width"]))<=8 and retry["y"]-owner["y"]<=90,{"owner":owner,"retry":retry})
        p.locator("[data-filter=blocked]").click();p.locator("#export-options summary").click();p.locator("#export-original").click()
        check("B all-record export includes an off-filter pending assignment","REL-108" in p.locator("#export-pending").inner_text() and p.locator("#export-summary").inner_text().startswith("8 releases in the full queue."))
        attempted=[];p.on("download",lambda d:attempted.append(d.suggested_filename))
        p.locator("#confirm-export").click()
        check("B failed original export saves no misleading download",p.locator("#export-error").is_visible() and not attempted)
        shot(p,"B-r4-hidden-pending-export-failure")
        p.evaluate("window.__failWrites=false")
        path=download(p,lambda:p.locator("#confirm-export").click(),"B-original-retry.csv");fields,rows=csv_data(path)
        check("B original export Retry keeps 8 rows 5 columns and recovered owner",len(rows)==8 and fields==["id","title","service","owner","status"] and next(x for x in rows if x["id"]=="REL-108")["owner"]=="Alex")
        p.reload(wait_until="networkidle")
        check("B recovered hidden assignment survives reload",p.evaluate("JSON.parse(localStorage.getItem('release-queue')).find(x=>x.id==='REL-108').owner")=="Alex")
        p.set_viewport_size({"width":390,"height":664})
        label=p.locator("#export>span").bounding_box()
        check("B phone CSV label is visibly readable",p.locator("#export>span").inner_text().strip()=="CSV" and label["width"]>20 and label["height"]>10)
        p.locator("[data-id=REL-107]").click();p.set_viewport_size({"width":320,"height":568});shot(p,"B-r4-detail-320")
        check("B 320px detail has no overflow",no_overflow(p))
        p.set_viewport_size({"width":390,"height":400});p.locator("#owner").select_option("Nora");p.reload(wait_until="networkidle")
        check("B short detail can save and return",p.locator("#owner").input_value()=="Nora")
        p.locator("#back").click();check("B short detail returns keyboard focus to release",p.locator("[data-id=REL-107]").evaluate("e=>e===document.activeElement"))

        zoom=page("B",viewport=(390,664));zoom.locator("[data-id=REL-107]").click();zoom.evaluate(FAULT);zoom.locator("#owner").select_option("Mina");zoom.evaluate(LARGE)
        zoom.locator("#owner").scroll_into_view_if_needed();shot(zoom,"B-r4-pending-200")
        owner=zoom.locator("#owner").bounding_box();retry=zoom.locator("#save").bounding_box()
        check("B 200% pending assignment leaves room for the full owner name",owner["width"]>=120 and retry["y"]>=owner["y"]+owner["height"],{"owner":owner,"retry":retry})
        zoom.evaluate("window.__failWrites=false");zoom.locator("#save").click();zoom.reload(wait_until="networkidle")
        check("B 200% Retry persists the selected owner",zoom.locator("#owner").input_value()=="Mina")

        c=page("C",3)
        note=(ROOT/"fixtures/C-user-note.txt").read_text()
        c.locator("[data-note-edit=s4]").click();c.locator("#note-text").fill(note);c.locator("#note-form button[type=submit]").click();c.reload(wait_until="networkidle")
        c.goto(base+"/studies/current-input/continuation/refinement-4/app/",wait_until="networkidle")
        check("C R3-entered long note continues in R4",c.evaluate("JSON.parse(localStorage.getItem('mend-saturday-plan-v1')).sessions.find(s=>s.id==='s4').notes")==note)
        toggle=c.locator("[data-notes=s4]")
        check("C desktop long note has a closed disclosure and all six sessions fit",toggle.is_visible() and toggle.get_attribute("aria-expanded")=="false" and not c.locator("#notes-s4").is_visible() and c.locator(".session").count()==6 and c.locator("[data-id=s6]").bounding_box()["y"]+c.locator("[data-id=s6]").bounding_box()["height"]<=900)
        toggle.focus();c.keyboard.press("Enter")
        check("C keyboard disclosure exposes complete entered note",c.locator("#notes-s4").is_visible() and c.locator("#notes-s4 .note-content>span").inner_text()==note)
        shot(c,"C-r4-long-note-open")
        tabs=0
        while tabs<8 and not c.evaluate("document.activeElement?.dataset.noteEdit==='s4'"):c.keyboard.press("Tab");tabs+=1
        check("C notes editor is reachable in the keyboard sequence",c.evaluate("document.activeElement?.dataset.noteEdit==='s4'"),{"tabs":tabs})
        c.keyboard.press("Enter");edited=note+'\nMarta says, "Use the blue tray."'
        c.locator("#note-text").fill(edited);c.evaluate(FAULT);c.locator("#note-form button[type=submit]").click()
        message=c.locator("#note-message").inner_text().lower()
        check("C failed note save retains full text and truthful error","could" in message and "save" in message and c.locator("#note-text").input_value()==edited)
        shot(c,"C-r4-note-save-failure")
        c.evaluate("window.__failWrites=false");c.locator("#note-form button[type=submit]").click();c.reload(wait_until="networkidle")
        check("C note Retry survives reload",c.evaluate("JSON.parse(localStorage.getItem('mend-saturday-plan-v1')).sessions.find(s=>s.id==='s4').notes")==edited)
        c.locator(".export summary").click()
        path=download(c,lambda:c.locator("#export-csv").click(),"C-long-note.csv");fields,rows=csv_data(path)
        check("C actual CSV retains six sessions and multiline quoted note",len(rows)==6 and next(x for x in rows if x["Session"]=="Chairs, stools & small fixes")["Notes"]==edited)
        if not c.locator("#export-html").is_visible():c.locator(".export summary").click()
        path=download(c,lambda:c.locator("#export-html").click(),"C-long-note.html")
        check("C actual HTML retains the same note",edited in html.unescape(path.read_text()))
        c.set_viewport_size({"width":320,"height":568});c.evaluate("scrollTo(0,0)")
        check("C 320px mark restores identity without growing header",c.locator(".brand-mark").is_visible() and c.locator(".masthead").bounding_box()["height"]<=66 and no_overflow(c))
        shot(c,"C-r4-phone-320")
        check("No new application errors",not result["page_errors"],result["page_errors"])
        result["outcome"]="passed"
    except Exception:
        result["outcome"]="failed";result["exception"]=traceback.format_exc();raise
    finally:
        result["finished"]=datetime.datetime.now(datetime.timezone.utc).isoformat()
        (out/"results.json").write_text(json.dumps(result,ensure_ascii=False,indent=2))
        for context in contexts:context.close()
        print("EXTRA_RESULT",out,result["outcome"],len(result["checks"]),flush=True)
    return out,result
if __name__=="__main__":
    with sync_playwright() as pw:
        browser=pw.chromium.launch(channel="chrome",headless=True)
        try:run(browser)
        finally:browser.close()
