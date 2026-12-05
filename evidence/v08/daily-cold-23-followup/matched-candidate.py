candidate_session=author_atlas_single(a)
after={"atlas_after_single_set":{"url":candidate_session,"addSetVisible":a.get_by_role("button",name="新增組",exact=True).is_visible()}}
assert after["atlas_after_single_set"]["addSetVisible"]
shot(a,"after-atlas-single-recorded-1440x900")
a.get_by_role("link",name="今日",exact=True).click();a.wait_for_timeout(300);shot(a,"after-atlas-long-home-1440x900")
after["atlas_home"]=a.locator(".today-workout").evaluate("e=>({height:e.getBoundingClientRect().height,titleHeight:e.querySelector('h2').getBoundingClientRect().height,title:e.querySelector('h2').textContent,exercise:e.querySelector('.today-workout-preview')?.textContent})")
a.set_viewport_size({"width":390,"height":844});shot(a,"after-atlas-long-home-390x844")
after["kanso"]=[]
title_reads=[]
def read_full_title(page,tag):
 title=page.get_by_role("textbox",name="筆記標題",exact=True);title.click();title.press("Control+Home")
 trace=[];last=-1
 for n in range(90):
  state=title.evaluate("e=>({top:e.scrollTop,height:e.clientHeight,total:e.scrollHeight,start:e.selectionStart,end:e.selectionEnd,length:e.value.length})")
  if state["top"]!=last:
   title.screenshot(path=str(D/(tag+f"-read-{len(trace):02}.png")))
   trace.append(state);last=state["top"]
  if state["end"]>=state["length"]:break
  title.press("ArrowDown")
 title.press("Control+End")
 state=title.evaluate("e=>({top:e.scrollTop,height:e.clientHeight,total:e.scrollHeight,start:e.selectionStart,end:e.selectionEnd,length:e.value.length})")
 title.screenshot(path=str(D/(tag+"-read-end.png")));trace.append(state)
 assert title.input_value()==INPUT["kansoTitle"]
 assert state["end"]==state["length"]
 assert state["top"]+state["height"]>=state["total"]-2
 return {"tag":tag,"nativeActions":"click, Control+Home, repeated ArrowDown, Control+End","positions":trace,"fullValuePreserved":True,"endReached":True,"overlappingVisibleSteps":all(b["top"]-x["top"]<=x["height"]+2 for x,b in zip(trace,trace[1:]))}
body_expected=k.get_by_role("textbox",name="筆記內容",exact=True).inner_text()
for w,h in viewports:
 item={"viewport":[w,h]}
 k.set_viewport_size({"width":w,"height":h});k.goto(kanso_url);k.wait_for_timeout(450)
 title=k.get_by_role("textbox",name="筆記標題",exact=True);title.click();title.press("Control+Home")
 item["normal"]=title_geometry(k);shot(k,f"after-kanso-title-{w}x{h}")
 title_reads.append(read_full_title(k,f"kanso-title-{w}x{h}-normal"))
 title.press("Control+Home");item["fontBaseline"]=k.evaluate(font_rules);k.wait_for_timeout(150);item["font2"]=title_geometry(k);item["fontValidation"]=k.evaluate(font_validate)
 shot(k,f"after-kanso-title-{w}x{h}-font2")
 title_reads.append(read_full_title(k,f"kanso-title-{w}x{h}-font2"))
 k.keyboard.insert_text("｜明日");k.keyboard.press("Control+Z");assert title.input_value()==INPUT["kansoTitle"];item["titleUndoPreserved"]=True
 editor=k.get_by_role("textbox",name="筆記內容",exact=True);editor.click();editor.press("Control+End");k.keyboard.insert_text(" [working check]");editor.press("Control+Z")
 item["bodyUndoPreserved"]=editor.inner_text()==body_expected
 item["titleStillVisibleWhileBodyFocused"]=title.is_visible()
 title.click();title.press("Control+Home")
 item["rebaseline"]=k.evaluate(font_rules);k.wait_for_timeout(100);item["afterTaskFontValidation"]=k.evaluate(font_validate)
 item["task"]="passed" if item["bodyUndoPreserved"] and item["titleStillVisibleWhileBodyFocused"] and not item["afterTaskFontValidation"]["mismatches"] and item["afterTaskFontValidation"]["replacedOrAdded"]==0 else "failed"
 after["kanso"].append(item)
 (E/"matched-after.json").write_text(json.dumps(after,ensure_ascii=False,indent=2)+"\n")
 (E/"title-reading-traces.json").write_text(json.dumps(title_reads,ensure_ascii=False,indent=2)+"\n")
k.set_viewport_size({"width":1440,"height":900});k.goto(kanso_url);k.wait_for_timeout(400)
editor=k.get_by_role("textbox",name="筆記內容",exact=True);editor.click();editor.press("Control+Home");editor.press("Control+A")
selection=k.evaluate("getSelection().toString()")
after["kanso_select_all"]={"selection":selection,"body":editor.inner_text(),"wholeDocument":__import__("re").sub(r"\s+","",selection)==__import__("re").sub(r"\s+","",editor.inner_text())}
editor.press("ArrowRight")
title=k.get_by_role("textbox",name="筆記標題",exact=True);title.click();title.press("Control+A");k.keyboard.insert_text("海風工作室｜明天的三件事");shot(k,"after-kanso-ordinary-title-1440x900")
k.set_viewport_size({"width":390,"height":844});shot(k,"after-kanso-ordinary-title-390x844");title.press("Control+Z");assert title.input_value()==INPUT["kansoTitle"];title.press("Tab");k.wait_for_timeout(900)
k.set_viewport_size({"width":1440,"height":900});k.goto("http://127.0.0.1:6552/?view=home");k.wait_for_timeout(500);shot(k,"after-kanso-home-1440x900")
k.set_viewport_size({"width":390,"height":844});shot(k,"after-kanso-home-390x844")
(E/"matched-after.json").write_text(json.dumps(after,ensure_ascii=False,indent=2)+"\n")
print({"candidateSetAddVisible":after["atlas_after_single_set"]["addSetVisible"],"titleHeights":[[x["viewport"],x["normal"]["height"],x["font2"]["height"],x["task"]] for x in after["kanso"]],"selectAll":after["kanso_select_all"]["wholeDocument"],"fullTitleReadingTraces":len(title_reads)})
