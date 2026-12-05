prefix=(E/"validate-final-kanso.py").read_text().split("navigation_checks=[]")[0].replace("kanso-candidate-build-v4","kanso-candidate-build-v5").replace("dist-iteration23-candidate-final-v2","dist-iteration23-candidate-frozen").replace("candidate-kanso-final-v2.log","candidate-kanso-frozen.log")
exec(prefix)
for item in navigation_checks:item["validatedBuild"]="v4; desktop navigation styles identical to frozen"
k.goto("http://127.0.0.1:6552/?view=home");k.wait_for_timeout(500);shot(k,"frozen-kanso-home-1440x900")
for w,h in [(390,844),(320,568),(390,420)]:
 k.set_viewport_size({"width":w,"height":h});k.goto("http://127.0.0.1:6552/?view=home");k.reload();k.wait_for_timeout(400)
 for enlarged in [False,True]:
  item={"viewport":[w,h],"font2":enlarged,"validatedBuild":"frozen"}
  if enlarged:item["baseline"]=k.evaluate(font_rules);k.wait_for_timeout(100)
  item["audit"]=k.evaluate(audit_function,{})
  assert not item["audit"]["findings"],item["audit"]["findings"]
  item["dockLabels"]=k.locator(".mobile-dock > button").evaluate_all("(es)=>es.map(e=>({label:e.textContent,font:getComputedStyle(e).fontSize,width:e.getBoundingClientRect().width,height:e.getBoundingClientRect().height}))")
  assert all(float(e["font"].replace("px",""))==(24 if enlarged else 12) for e in item["dockLabels"])
  k.locator(".mobile-dock > button").first.click()
  if enlarged:
   item["afterTaskBaseline"]=k.evaluate(font_rules);item["fontValidation"]=k.evaluate(font_validate)
   assert not item["fontValidation"]["mismatches"] and item["fontValidation"]["replacedOrAdded"]==0
  shot(k,f"frozen-kanso-home-{w}x{h}"+("-font2" if enlarged else ""))
  navigation_checks.append(item)
  (E/"final-kanso-navigation-validation.json").write_text(json.dumps(navigation_checks,ensure_ascii=False,indent=2)+"\n")
focused_editor=[]
for w,h in [(1440,900),(390,420)]:
 k.set_viewport_size({"width":w,"height":h});k.goto(kanso_url);k.reload();k.wait_for_timeout(450)
 title=k.get_by_label("筆記標題",exact=True);title.click();title.press("Control+Home");shot(k,f"frozen-kanso-note-{w}x{h}")
 baseline=k.evaluate(font_rules);k.wait_for_timeout(100);shot(k,f"frozen-kanso-note-{w}x{h}-font2")
 editor=k.get_by_role("textbox",name="筆記內容",exact=True);assert editor.inner_text()==kanso_body_final
 editor.click();editor.press("Control+End");k.keyboard.insert_text(" [final navigation check]");editor.press("Control+Z")
 assert editor.inner_text()==kanso_body_final and title.is_visible()
 title.click();title.press("Control+End");assert title.input_value()==INPUT["kansoTitle"];title.screenshot(path=str(D/f"frozen-kanso-title-end-{w}x{h}-font2.png"));title.press("Control+Home")
 reb=k.evaluate(font_rules);validation=k.evaluate(font_validate);assert not validation["mismatches"] and validation["replacedOrAdded"]==0
 focused_editor.append({"viewport":[w,h],"baseline":baseline,"rebaseline":reb,"validation":validation,"fullTitleExact":True,"titleStillVisibleDuringBodyFocus":True,"bodyEditUndoExact":True,"freshContextDataExact":True})
(E/"final-kanso-focused-validation.json").write_text(json.dumps({"navigationStates":navigation_checks,"editorStates":focused_editor},ensure_ascii=False,indent=2)+"\n")
print({"passedNavigationStates":len(navigation_checks),"passedFocusedEditorStates":len(focused_editor),"frozenKansoBuildExit":next(p for p,f,n in owned if n=="build:kanso-candidate-build-v5").poll()})
