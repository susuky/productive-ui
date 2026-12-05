atlas_checks={"sequentialSetAddAfterEach":True,"draftReloadExact":True,"offlineNotesReturnExact":True,"savedThreeSets":True,"viewports":[],"titleRead":[]}
def atlas_read_title(page,tag):
 title=page.get_by_label("訓練名稱（選填）",exact=True)
 title.click();title.press("Home")
 trace=[];last=-1
 for j in range(20):
  state=title.evaluate("e=>({left:e.scrollLeft,width:e.clientWidth,total:e.scrollWidth,start:e.selectionStart,end:e.selectionEnd,length:e.value.length})")
  if state["left"]!=last:
   title.screenshot(path=str(D/(tag+f"-read-{len(trace):02}.png")))
   trace.append(state);last=state["left"]
  if state["end"]>=state["length"]:break
  for _ in range(8):title.press("ArrowRight")
 title.press("End")
 state=title.evaluate("e=>({left:e.scrollLeft,width:e.clientWidth,total:e.scrollWidth,start:e.selectionStart,end:e.selectionEnd,length:e.value.length})")
 title.screenshot(path=str(D/(tag+"-read-end.png")));trace.append(state)
 assert title.input_value()==INPUT["atlasTitle"] and state["end"]==state["length"]
 return {"tag":tag,"nativeActions":"click, Home, repeated ArrowRight, End","positions":trace,"endReached":True,"fullValuePreserved":True,"overlappingVisibleSteps":all(b["left"]-x["left"]<=x["width"]+2 for x,b in zip(trace,trace[1:]))}
for w,h in viewports:
 a.set_viewport_size({"width":w,"height":h});a.goto(candidate_session);a.wait_for_timeout(400)
 a.get_by_role("button",name="當日筆記與訓練設定",exact=True).click()
 shot(a,f"after-atlas-title-notes-{w}x{h}")
 atlas_checks["titleRead"].append(atlas_read_title(a,f"atlas-title-{w}x{h}-normal"))
 title=a.get_by_label("訓練名稱（選填）",exact=True);title.press("Home")
 baseline=a.evaluate(font_rules);a.wait_for_timeout(120)
 atlas_checks["titleRead"].append(atlas_read_title(a,f"atlas-title-{w}x{h}-font2"))
 a.keyboard.insert_text("｜明日");title.press("Control+Z");assert title.input_value()==INPUT["atlasTitle"]
 notes=a.locator("textarea:visible");notes.click();notes.press("Control+End");a.keyboard.insert_text(" [working check]");notes.press("Control+Z");assert notes.input_value()==atlas_notes_final
 title.click();title.press("Home")
 reb=a.evaluate(font_rules);a.wait_for_timeout(120)
 validation=a.evaluate(font_validate)
 shot(a,f"after-atlas-title-notes-{w}x{h}-font2")
 assert not validation["mismatches"] and validation["replacedOrAdded"]==0
 a.get_by_role("button",name="儲存",exact=True).click()
 atlas_checks["viewports"].append({"viewport":[w,h],"allFontsBaseline":baseline,"afterTaskRebaseline":reb,"validation":validation,"titleEditUndoExact":True,"notesEditUndoExact":True,"nativeSaveReachable":True})
 (E/"atlas-validation.json").write_text(json.dumps(atlas_checks,ensure_ascii=False,indent=2)+"\n")
print({"atlasViewports":len(atlas_checks["viewports"]),"atlasNativeTitleReads":len(atlas_checks["titleRead"])})
print(run(["rg","--files","-g","*audit*.mjs","-g","*measure*.mjs"])["stdout"])
print(run(["rg","-n","firstDay|initialRecordsReady|first-day","apps/web/src/components/TodayOverview.tsx"],cwd=ATLAS_SRC)["stdout"])
