k.get_by_label("手形（平移工具） — H",exact=True).locator("xpath=ancestor::label").click()
shot(k,"after-kanso-canvas-before-pan")
k.mouse.move(1000,735);k.mouse.down();k.mouse.move(1080,775,steps=12);k.mouse.up()
canvas_panned=canvas_export("kanso-canvas-panned");shot(k,"after-kanso-canvas-panned")
keys=["id","type","x","y","width","height","text","originalText"]
scene_equal=lambda left,right:all({z:e.get(z) for z in keys}=={z:object_at(right,e["id"]).get(z) for z in keys} for e in left["elements"] if not e.get("isDeleted"))
assert scene_equal(canvas_edited,canvas_panned)
k.get_by_role("button",name="設定",exact=True).click()
with k.expect_file_chooser() as fi:k.get_by_role("button",name="匯入檔案",exact=True).click()
fi.value.set_files(str(E/"kanso-canvas-edited.excalidraw"));k.wait_for_timeout(800);canvas_import_url=k.url
canvas_imported=canvas_export("kanso-canvas-imported");assert scene_equal(canvas_edited,canvas_imported)
ck3=browser.new_context(viewport={"width":1440,"height":900},accept_downloads=True);contexts.append(ck3);k3=ck3.new_page();k3.set_default_timeout(7000)
k3.goto(canvas_import_url);k3.wait_for_timeout(600)
canvas_fresh=canvas_export("kanso-canvas-fresh",k3);assert scene_equal(canvas_edited,canvas_fresh)
canvas_checks={"moveChangedCoordinates":True,"undoRestoredOriginal":True,"editedOriginalTextExact":True,"panKeptObjectCoordinates":True,"nativeImportPreserved":True,"freshContextPreserved":True,"viewports":[]}
for w,h in viewports:
 k.set_viewport_size({"width":w,"height":h});k.goto(canvas_import_url);k.wait_for_timeout(450)
 k.get_by_role("button",name="顯示全部內容",exact=True).click();k.wait_for_timeout(100)
 shot(k,f"after-kanso-canvas-{w}x{h}")
 k.get_by_role("button",name="展開繪圖工具",exact=True).click()
 baseline=k.evaluate(font_rules);k.wait_for_timeout(120)
 bounds=k.locator("canvas.interactive").bounding_box()
 cx=bounds["x"]+bounds["width"]*.65;cy=bounds["y"]+bounds["height"]*.65
 k.mouse.click(cx,cy);k.keyboard.press("h")
 assert k.get_by_label("手形（平移工具） — H",exact=True).is_checked()
 k.mouse.move(cx,cy);k.mouse.down();k.mouse.move(cx+30,cy-25,steps=10);k.mouse.up()
 rebaseline=k.evaluate(font_rules);k.wait_for_timeout(100)
 validation=k.evaluate(font_validate);assert not validation["mismatches"] and validation["replacedOrAdded"]==0
 shot(k,f"after-kanso-canvas-{w}x{h}-font2")
 canvas_checks["viewports"].append({"viewport":[w,h],"baseline":baseline,"rebaseline":rebaseline,"validation":validation,"nativeHandPan":"completed","canvasRect":bounds})
 (E/"canvas-validation.json").write_text(json.dumps(canvas_checks,ensure_ascii=False,indent=2)+"\n")
 print({"canvasViewport":[w,h],"font2Task":"passed"})
ckm=browser.new_context(viewport={"width":390,"height":844},has_touch=True,is_mobile=True,accept_downloads=True);contexts.append(ckm);km=ckm.new_page();km.set_default_timeout(7000);cdp=ckm.new_cdp_session(km)
touch_checks=[]
for w,h in [(390,844),(320,568),(390,420)]:
 km.set_viewport_size({"width":w,"height":h});km.goto(canvas_import_url);km.wait_for_timeout(450)
 km.get_by_role("button",name="顯示全部內容",exact=True).click()
 baseline=km.evaluate(font_rules);km.wait_for_timeout(100)
 rect=km.locator("canvas.interactive").bounding_box();cx=w/2;cy=rect["y"]+rect["height"]*.5
 shot(km,f"after-kanso-canvas-touch-{w}x{h}-font2-before")
 scale=km.evaluate("visualViewport.scale")
 points=lambda delta:[{"x":cx-delta,"y":cy,"id":1},{"x":cx+delta,"y":cy,"id":2}]
 cdp.send("Input.dispatchTouchEvent",{"type":"touchStart","touchPoints":points(35)})
 for delta in [45,55,65,75,85]:
  cdp.send("Input.dispatchTouchEvent",{"type":"touchMove","touchPoints":points(delta)});km.wait_for_timeout(30)
 cdp.send("Input.dispatchTouchEvent",{"type":"touchEnd","touchPoints":[]});km.wait_for_timeout(150)
 shot(km,f"after-kanso-canvas-touch-{w}x{h}-font2-after")
 rebaseline=km.evaluate(font_rules);validation=km.evaluate(font_validate);assert not validation["mismatches"] and validation["replacedOrAdded"]==0
 touch_checks.append({"viewport":[w,h],"method":"two-contact CDP touch gesture, fresh has_touch/is_mobile context","startDistance":70,"endDistance":170,"browserScaleBefore":scale,"browserScaleAfter":km.evaluate("visualViewport.scale"),"fontValidation":validation,"canvasRect":rect})
 (E/"canvas-touch-validation.json").write_text(json.dumps(touch_checks,ensure_ascii=False,indent=2)+"\n")
 print({"touchViewport":[w,h],"font2Task":"passed"})
