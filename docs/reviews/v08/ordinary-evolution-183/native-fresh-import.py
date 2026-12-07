ctx=new_context("fresh-import");contexts.append(ctx)
sw=ctx.pages[0];bk=ctx.new_page()
sw.goto(urls["sw"]);bk.goto(urls["bk"])
shot(sw,"fresh-blank-sw");shot(bk,"fresh-blank-bk")
log("blank-profile",{"stillworkDocuments":sw.locator(".note-row").count(),"bookshopBooks":bk.locator("#bookGrid [data-book]").count(),"pendingCart":bk.locator("#cartCount").inner_text()})
sw_import(sw,E/"native/sw-a.json");bk_import(bk,E/"native/bk-a.json")
sw_b=sw_export(sw,"sw-b");bk_b=bk_export(bk,"bk-b")
assert compare(E/"native/sw-a.json",sw_b,"sw-fresh").get("pass")
assert compare(E/"native/bk-a.json",bk_b,"bk-fresh").get("pass")
assert audit_media(sw_b,"sw-b")["allOriginalBytesEqual"]
assert audit_media(bk_b,"bk-b")["allOriginalBytesEqual"]
sw_open(sw,s["title"]);bk_open(bk,b["title"])
assert value(sw.locator("#note-body"),"sw-imported-pending")==s["body"]+s["pendingSuffix"]
assert value(bk.locator("#editBookDescription"),"bk-imported-pending")==b["body"]+b["pendingSuffix"]
shot(sw,"fresh-import-sw");shot(bk,"fresh-import-bk")
# Native original-image downloads are usable outside the transfer file.
with sw.expect_download() as d:sw.get_by_role("link",name="Download "+media[0].name,exact=True).click()
out=E/"native"/("sw-original-"+media[0].name);d.value.save_as(str(out));assert out.read_bytes()==media[0].read_bytes()
with bk.expect_download() as d:bk.locator(".cover-original").click()
out=E/"native"/("bk-original-"+media[2].name);d.value.save_as(str(out));assert out.read_bytes()==media[2].read_bytes()
# The async draft status may change during 80-ms typing; native whole-field Undo remains one step.
for page,selector,original,label in [(sw,"#note-body",s["body"]+s["pendingSuffix"],"sw"),(bk,"#editBookDescription",b["body"]+b["pendingSuffix"],"bk")]:
 loc=page.locator(selector);loc.focus();page.keyboard.press("Control+A");page.keyboard.type("Native whole edit 183",delay=80)
 page.keyboard.press("Control+Z");restored=value(loc,label+"-80ms-undo")
 page.keyboard.press("Control+Shift+Z");redo=value(loc,label+"-80ms-redo")
 page.keyboard.press("Control+Z")
 report={"undoExact":restored==original,"redoExact":redo=="Native whole edit 183","restoredExact":loc.input_value()==original}
 dump("raw/"+label+"-80ms-native.json",report);log(label+"-80ms-native",report);assert all(report.values()),report
sw.locator("#save-note").click();sw.wait_for_function("document.querySelector('#save-note').disabled && document.querySelector('.save-label').textContent==='Saved'")
sw.reload();assert sw.locator("#note-body").input_value()==s["body"]+s["pendingSuffix"];assert sw.locator("#note-images img").count()==3
log("final-source-one-save-reload",{"product":"stillwork","text":True,"images":3})
bk.locator("#bookSave").click();bk.get_by_text("書目已儲存",exact=True).first.wait_for()
bk.reload();bk_open(bk,b["title"]);assert bk.locator("#editBookDescription").input_value()==b["body"]+b["pendingSuffix"];assert bk.locator(".cover-original").inner_text()==media[2].name
log("final-source-one-save-reload",{"product":"bookshop","text":True,"cover":media[2].name})
# Restore the native saved/pending source snapshot for like-for-like visual and cold continuation.
sw_import(sw,E/"native/sw-a.json");bk_import(bk,E/"native/bk-a.json")
sw_open(sw,s["title"]);bk_open(bk,b["title"])
