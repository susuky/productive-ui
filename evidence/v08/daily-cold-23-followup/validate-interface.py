# One everyday short title verifies that the long-title rule does not flatten ordinary composition.
a.set_viewport_size({"width":1440,"height":900});a.goto("http://127.0.0.1:6551/#/train");a.wait_for_timeout(300)
a.get_by_role("button",name="新增訓練紀錄",exact=True).click();a.get_by_label("訓練名稱（選填）",exact=True).fill("港邊晨練｜前蹲與划船");a.get_by_role("button",name="建立",exact=True).click();a.wait_for_timeout(250);ordinary_atlas_url=a.url
a.get_by_role("link",name="今日",exact=True).click();a.wait_for_timeout(200);shot(a,"after-atlas-ordinary-title-1440x900")
a.set_viewport_size({"width":390,"height":844});shot(a,"after-atlas-ordinary-title-390x844")
interface_audits=[]
for product,page,url in [("atlas-home",a,"http://127.0.0.1:6551/"),("kanso-home",k,"http://127.0.0.1:6552/?view=home")]:
 for w,h in viewports:
  page.set_viewport_size({"width":w,"height":h});page.goto(url);page.wait_for_timeout(400)
  for scaled in [False,True]:
   item={"product":product,"viewport":[w,h],"font2":scaled}
   if scaled:item["fontBaseline"]=page.evaluate(font_rules);page.wait_for_timeout(100);item["fontValidation"]=page.evaluate(font_validate)
   item["audit"]=page.evaluate(audit_function,{})
   item["pageOverflowPx"]=page.evaluate("Math.max(document.documentElement.scrollWidth-document.documentElement.clientWidth,0)")
   shot(page,f"audit-{product}-{w}x{h}"+("-font2" if scaled else ""))
   interface_audits.append(item)
for product,page,url in [("atlas-notes",a,candidate_session),("kanso-note",k,kanso_url),("kanso-canvas",k,canvas_import_url)]:
 for w,h in viewports:
  page.set_viewport_size({"width":w,"height":h});page.goto(url);page.wait_for_timeout(400)
  if product=="atlas-notes":
   page.get_by_role("button",name="當日筆記與訓練設定",exact=True).click();page.get_by_label("訓練名稱（選填）",exact=True).click();workspace="textarea";primary="textarea";records=None
  elif product=="kanso-note":
   page.get_by_label("筆記標題",exact=True).click();page.get_by_label("筆記標題",exact=True).press("Control+Home");workspace=".bn-editor";primary=".bn-editor";records=".bn-block-outer"
  else:
   page.get_by_role("button",name="顯示全部內容",exact=True).click();workspace=".excalidraw";primary=None;records=None
  baseline=page.evaluate(font_rules);page.wait_for_timeout(100)
  item={"product":product,"viewport":[w,h],"font2":True,"fontBaseline":baseline,"fontValidation":page.evaluate(font_validate),"audit":page.evaluate(audit_function,{})}
  item["workspace"]=page.evaluate(measure_function,{"workspace":workspace,"text":primary,"records":records})
  interface_audits.append(item)
(E/"interface-audits.json").write_text(json.dumps(interface_audits,ensure_ascii=False,indent=2)+"\n")
print({"auditStates":len(interface_audits),"findings":[{"product":x["product"],"viewport":x["viewport"],"font2":x["font2"],"findings":x["audit"]["findings"]} for x in interface_audits if x["audit"]["findings"]]})
print({"typecheckExit":typecheck_proc.poll(),"typecheckLog":(E/"atlas-typecheck.log").read_text()[-2000:]})
km.wait_for_timeout(800)
shot(km,"after-kanso-canvas-touch-390x420-font2-settled")
print({"canvasRender":km.locator("canvas").evaluate_all("(es)=>es.map(e=>({width:e.width,height:e.height,rect:e.getBoundingClientRect().toJSON(),transform:getComputedStyle(e).transform,filter:getComputedStyle(e).filter}))")})
