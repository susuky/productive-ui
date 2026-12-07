s=f["stillwork"];b=f["bookshop"]
sw.get_by_role("button",name="Documents",exact=True).click()
sw.get_by_role("button",name="New document",exact=True).click()
write(sw,sw.locator("#note-title"),s["title"]);write(sw,sw.locator("#note-body"),s["body"])
undo(sw,sw.locator("#note-body"),s["body"],"sw-first")
attach_sw(sw,media[:2],2)
sw.get_by_role("button",name="Save",exact=True).click()
sw.wait_for_function("document.querySelector('#save-note').disabled && document.querySelector('.save-label').textContent==='Saved'")
sw.reload()
assert value(sw.locator("#note-body"),"sw-first-reload")==s["body"]
assert sw.locator("#note-images img").count()==2
shot(sw,"sw-first-save-media")
sw_export(sw,"sw-first-save")
log("first-save-reload",{"product":"stillwork","fullText":True,"imageCount":2,"singleSave":True})

bk.get_by_role("button",name="書目管理",exact=True).click()
bk.get_by_role("button",name="新增書目",exact=True).click()
for selector,text in [("#editBookTitle",b["title"]),("#editBookAuthor",b["author"]),("#editBookCategory","文學"),("#editBookPrice","390"),("#editBookDescription",b["body"]),("#editBookNote",b["secondBody"])]:write(bk,bk.locator(selector),text)
undo(bk,bk.locator("#editBookDescription"),b["body"],"bk-first")
attach_bk(bk,media[0])
bk.get_by_role("button",name="儲存書目",exact=True).click()
bk.get_by_text("書目已儲存",exact=True).first.wait_for()
bk.reload();bk_open(bk,b["title"])
assert value(bk.locator("#editBookDescription"),"bk-first-reload")==b["body"]
assert bk.locator(".cover-original").inner_text()==media[0].name
shot(bk,"bk-first-save-media")
bk_export(bk,"bk-first-save")
log("first-save-reload",{"product":"bookshop","fullText":True,"cover":media[0].name,"singleSave":True})
