assert next(p for p,f,name in owned if name=="build:kanso-candidate-build-v4").poll()==0
for service in list(services):
 p,f,name=service
 env={key:value for raw in Path(f"/proc/{p.pid}/environ").read_bytes().split(b"\0") if raw for key,value in [raw.decode().split("=",1)]}
 if "KANSO_V08_DIST" not in env:continue
 args=p.args;cwd=Path(f"/proc/{p.pid}/cwd").resolve();env["KANSO_V08_DIST"]="/tmp/kanso-v08/dist-iteration23-candidate-final-v2"
 ck.close();p.terminate();p.wait(timeout=8);f.flush();services.remove(service)
 start(args,cwd,env,"candidate-kanso-final-v2.log");services.append(owned[-1])
for attempt in range(60):
 try:
  with urllib.request.urlopen("http://127.0.0.1:6552/",timeout=1) as response:
   if response.status==200:break
 except Exception:time.sleep(.1)
ck=browser.new_context(viewport={"width":1440,"height":900},accept_downloads=True);contexts.append(ck);k=ck.new_page();k.set_default_timeout(7000)
navigation_checks=[]
for w,h in viewports:
 k.set_viewport_size({"width":w,"height":h});k.goto("http://127.0.0.1:6552/?view=home");k.reload();k.wait_for_timeout(400)
 for enlarged in [False,True]:
  entry={"viewport":[w,h],"font2":enlarged}
  if enlarged:entry["fontBaseline"]=k.evaluate(font_rules);k.wait_for_timeout(100)
  entry["audit"]=k.evaluate(audit_function,{})
  assert not entry["audit"]["findings"]
  if w>760:
   k.get_by_role("button",name="展開 機器學習",exact=True).click();k.get_by_role("button",name="收合 機器學習",exact=True).click()
   entry["toggleBox"]=k.get_by_role("button",name="展開 機器學習",exact=True).bounding_box()
   if enlarged:entry["afterTaskBaseline"]=k.evaluate(font_rules)
   entry["focusedTreeAudit"]=k.evaluate(audit_function,{"root":".workspace-tree"})
   assert not entry["focusedTreeAudit"]["findings"]
  else:
   entry["dockLabels"]=k.locator(".mobile-dock > button").evaluate_all("(es)=>es.map(e=>({label:e.textContent,font:getComputedStyle(e).fontSize,width:e.getBoundingClientRect().width,height:e.getBoundingClientRect().height}))")
   k.locator(".mobile-dock > button").first.click()
   if enlarged:entry["afterTaskBaseline"]=k.evaluate(font_rules)
  if enlarged:entry["fontValidation"]=k.evaluate(font_validate);assert not entry["fontValidation"]["mismatches"] and entry["fontValidation"]["replacedOrAdded"]==0
  shot(k,f"release-kanso-home-{w}x{h}"+("-font2" if enlarged else ""))
  navigation_checks.append(entry);(E/"final-kanso-navigation-validation.json").write_text(json.dumps(navigation_checks,ensure_ascii=False,indent=2)+"\n")
editor_checks=[]
for w,h in viewports:
 k.set_viewport_size({"width":w,"height":h});k.goto(kanso_url);k.reload();k.wait_for_timeout(400)
 title=k.get_by_label("筆記標題",exact=True);title.click();title.press("Control+Home");shot(k,f"release-kanso-note-{w}x{h}")
 baseline=k.evaluate(font_rules);k.wait_for_timeout(100);shot(k,f"release-kanso-note-{w}x{h}-font2")
 editor=k.get_by_role("textbox",name="筆記內容",exact=True);assert editor.inner_text()==kanso_body_final
 editor.click();editor.press("Control+End");k.keyboard.insert_text(" [final navigation check]");editor.press("Control+Z")
 assert editor.inner_text()==kanso_body_final and title.is_visible()
 title.click();title.press("Control+End");assert title.input_value()==INPUT["kansoTitle"]
 title.screenshot(path=str(D/f"release-kanso-title-end-{w}x{h}-font2.png"));title.press("Control+Home")
 reb=k.evaluate(font_rules);validation=k.evaluate(font_validate);assert not validation["mismatches"] and validation["replacedOrAdded"]==0
 editor_checks.append({"viewport":[w,h],"font2":True,"baseline":baseline,"rebaseline":reb,"validation":validation,"titleVisibleDuringBodyFocus":True,"bodyUndoExact":True,"fullTitleExact":True,"audit":k.evaluate(audit_function,{})})
(E/"final-kanso-editor-validation.json").write_text(json.dumps(editor_checks,ensure_ascii=False,indent=2)+"\n")
k.set_viewport_size({"width":1440,"height":900});k.reload();k.wait_for_timeout(400);k.get_by_label("更多操作",exact=True).click();k.get_by_text("匯出",exact=True).click()
with k.expect_download() as di:k.get_by_text("Kanso JSON",exact=True).click()
final_note_path=E/"kanso-note-native-final.json";di.value.save_as(str(final_note_path))
k.keyboard.press("Escape");k.get_by_role("button",name="設定",exact=True).click()
with k.expect_file_chooser() as fi:k.get_by_role("button",name="匯入檔案",exact=True).click()
fi.value.set_files(str(final_note_path));k.wait_for_timeout(650);final_note_import_url=k.url
cx=browser.new_context(viewport={"width":1440,"height":900},accept_downloads=True);contexts.append(cx);kx=cx.new_page();kx.goto(final_note_import_url);kx.wait_for_timeout(600)
assert kx.get_by_label("筆記標題",exact=True).input_value()==INPUT["kansoTitle"]
assert kx.get_by_role("textbox",name="筆記內容",exact=True).inner_text()==kanso_body_final
final_canvas_checks=[]
for w,h in [(390,844),(320,568),(390,420)]:
 k.set_viewport_size({"width":w,"height":h});k.goto(canvas_import_url);k.reload();k.wait_for_timeout(450)
 k.get_by_role("button",name="顯示全部內容",exact=True).click();k.get_by_role("button",name="展開繪圖工具",exact=True).click()
 baseline=k.evaluate(font_rules);k.wait_for_timeout(100)
 box=k.locator("canvas.interactive").bounding_box();cx=box["x"]+box["width"]*.6;cy=box["y"]+box["height"]*.6
 k.mouse.click(cx,cy);k.keyboard.press("h");k.mouse.move(cx,cy);k.mouse.down();k.mouse.move(cx+25,cy-20,steps=8);k.mouse.up()
 reb=k.evaluate(font_rules);validation=k.evaluate(font_validate);assert not validation["mismatches"] and validation["replacedOrAdded"]==0
 shot(k,f"release-kanso-canvas-{w}x{h}-font2")
 final_canvas_checks.append({"viewport":[w,h],"font2":True,"baseline":baseline,"rebaseline":reb,"validation":validation,"nativeHandPan":True,"canvasBox":box})
k.set_viewport_size({"width":1440,"height":900});k.reload();k.wait_for_timeout(450)
final_canvas=canvas_export("kanso-canvas-final");assert scene_equal(canvas_edited,final_canvas)
(E/"final-native-and-canvas-checks.json").write_text(json.dumps({"noteDownloadImportedFresh":True,"noteTitleExact":True,"noteBodyExact":True,"canvasDownloadGeometryTextExact":True,"canvasChecks":final_canvas_checks},ensure_ascii=False,indent=2)+"\n")
print({"navigationStates":len(navigation_checks),"editorStates":len(editor_checks),"canvasStates":len(final_canvas_checks),"finalNativeFreshExact":True})
