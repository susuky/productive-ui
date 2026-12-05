print({"measurementCorrection":"Atlas note textarea lies below the visible title at short-screen 2x. Preserve opening-state audit, then focus the actual textarea and measure the reachable writing region."})
for product,page,url in [("atlas-notes",a,candidate_session),("kanso-note",k,kanso_url),("kanso-canvas",k,canvas_import_url)]:
 for w,h in viewports:
  if any(x["product"]==product and x["viewport"]==[w,h] for x in interface_audits):continue
  page.set_viewport_size({"width":w,"height":h});page.goto(url);page.reload();page.wait_for_timeout(400)
  if product=="atlas-notes":
   page.get_by_role("button",name="當日筆記與訓練設定",exact=True).click();page.get_by_label("訓練名稱（選填）",exact=True).click();workspace="textarea";primary="textarea";records=None
  elif product=="kanso-note":
   page.get_by_label("筆記標題",exact=True).click();page.get_by_label("筆記標題",exact=True).press("Control+Home");workspace=".bn-editor";primary=".bn-editor";records=".bn-block-outer"
  else:
   page.get_by_role("button",name="顯示全部內容",exact=True).click();workspace=".excalidraw";primary=None;records=None
  baseline=page.evaluate(font_rules);page.wait_for_timeout(100)
  item={"product":product,"viewport":[w,h],"font2":True,"fontBaseline":baseline,"fontValidation":page.evaluate(font_validate),"audit":page.evaluate(audit_function,{})}
  try:item["workspace"]=page.evaluate(measure_function,{"workspace":workspace,"text":primary,"records":records})
  except Exception as exc:
   item["openingWorkspaceMeasurement"]={"visible":False,"message":str(exc).splitlines()[0]}
   assert product=="atlas-notes"
   page.locator("textarea:visible").click()
   item["afterFocusFontBaseline"]=page.evaluate(font_rules);item["afterFocusFontValidation"]=page.evaluate(font_validate)
   item["workspace"]=page.evaluate(measure_function,{"workspace":workspace,"text":primary,"records":records})
   shot(page,f"final-audit-{product}-{w}x{h}-font2-writing")
  interface_audits.append(item)
  (E/"interface-audits.json").write_text(json.dumps(interface_audits,ensure_ascii=False,indent=2)+"\n")
print({"finalAuditStates":len(interface_audits),"statesWithFindings":sum(bool(x["audit"]["findings"]) for x in interface_audits)})
s=(E/"validate-atlas-matrix.py").read_text()
s=s[:s.index('print(run(["rg"')]
s=s.replace('a.goto(candidate_session);a.wait_for_timeout(400)','a.goto(candidate_session);a.reload();a.wait_for_timeout(400)')
s=s.replace('f"after-atlas-title-notes-','f"final-after-atlas-title-notes-').replace('f"atlas-title-','f"final-atlas-title-')
s=s.replace('"atlas-validation.json"','"atlas-validation-v2.json"')
s=s.replace('trace=[];last=-1','trace=[];last=-1\n original_font=title.evaluate("e=>({font:getComputedStyle(e).fontSize,rootFont:getComputedStyle(document.documentElement).fontSize})")')
s=s.replace('return {"tag":tag,','return {"tag":tag,"observedFont":original_font,')
(E/"validate-atlas-matrix-v2.py").write_text(s)
print({"normalFontCorrection":"Explicit reload before each viewport also removes the previous viewport's injected CSS in Atlas same-hash routes. Initial traces retained; final traces include observed font and root size."})
exec(s)
km.wait_for_timeout(800);shot(km,"after-kanso-canvas-touch-390x420-font2-settled")
print({"canvasRender":km.locator("canvas").evaluate_all("(es)=>es.map(e=>({width:e.width,height:e.height,rect:e.getBoundingClientRect().toJSON(),transform:getComputedStyle(e).transform,filter:getComputedStyle(e).filter}))")})
