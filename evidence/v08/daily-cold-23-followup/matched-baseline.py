import ast
viewports=[(1440,900),(1024,768),(390,844),(320,568),(390,420)]
font_rules=ast.literal_eval(ast.parse((oldE/"final-font-audit-v3.py").read_text()).body[0].value)
font_validate="""() => {const bs=window.__reviewFontBaseline||[];const all=Array.from(document.querySelectorAll('*')).filter(e=>e instanceof HTMLElement);const live=bs.filter(b=>b.e.isConnected);return {connected:live.length,replacedOrAdded:all.filter(e=>!live.some(b=>b.e===e)).length,rootFont:getComputedStyle(document.documentElement).fontSize,mismatches:live.flatMap(b=>{const c=getComputedStyle(b.e);const f=parseFloat(c.fontSize)/b.font;const line=parseFloat(b.line);const l=Number.isFinite(line)?parseFloat(c.lineHeight)/line:2;return Math.abs(f-2)>.005||Math.abs(l-2)>.005?[{tag:b.e.tagName,fontRatio:f,lineRatio:l}]:[]})}}"""
measure_js=(ROOT/"skills/productive-ui/scripts/measure-workspace.mjs").read_text().replace("export function measureWorkspace","function measureWorkspace").strip()+"\nmeasureWorkspace"
measure_function="("+measure_js.split("function measureWorkspace",1)[1].join([])+")" if False else "(function measureWorkspace"+measure_js.split("function measureWorkspace",1)[1].rsplit("measureWorkspace",1)[0]+")"
# The module is a self-contained exported function.
measure_function=(ROOT/"skills/productive-ui/scripts/measure-workspace.mjs").read_text().replace("export function measureWorkspace","function measureWorkspace")
measure_function="("+measure_function[measure_function.index("function measureWorkspace"):].strip()+")"
def title_geometry(page):
 return page.get_by_role("textbox",name="筆記標題",exact=True).evaluate("""e=>{let r=e.getBoundingClientRect(),ed=document.querySelector('.bn-editor'),er=ed?.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,scrollHeight:e.scrollHeight,scrollTop:e.scrollTop,font:getComputedStyle(e).fontSize,lineHeight:getComputedStyle(e).lineHeight,value:e.value,editorTop:er?.top,viewportHeight:innerHeight}}""")
def author_atlas_single(page):
 page.get_by_role("link",name="訓練",exact=True).click()
 page.get_by_role("button",name="新增訓練紀錄",exact=True).click()
 page.get_by_label("訓練名稱（選填）",exact=True).fill(INPUT["atlasTitle"])
 page.get_by_role("button",name="建立",exact=True).click();page.wait_for_timeout(350)
 page.get_by_role("button",name="當日筆記與訓練設定",exact=True).click()
 page.locator("textarea:visible").fill(INPUT["atlasNotes"]);page.get_by_role("button",name="儲存",exact=True).click()
 page.get_by_role("button",name="新增動作",exact=True).click();page.get_by_role("searchbox",name="搜尋動作、別名或器材",exact=True).fill("前蹲");page.get_by_role("button",name="新增前蹲",exact=True).click()
 page.get_by_role("button",name="新增組",exact=True).click()
 page.get_by_label("第 1 組總重量 kg",exact=True).fill("62.5");page.get_by_label("第 1 組次數",exact=True).fill("8");page.get_by_label("第 1 組次數",exact=True).press("Tab")
 page.get_by_role("button",name="記錄第 1 組",exact=True).click();page.wait_for_timeout(350)
 return page.url
baseline_session=author_atlas_single(a)
before={"atlas_after_single_set":{"url":baseline_session,"addSetVisible":a.get_by_role("button",name="新增組",exact=True).is_visible()}}
shot(a,"before-atlas-single-recorded-1440x900")
a.get_by_role("link",name="今日",exact=True).click();a.wait_for_timeout(300);shot(a,"before-atlas-long-home-1440x900")
before["atlas_home"]=a.locator(".today-workout").evaluate("e=>({height:e.getBoundingClientRect().height,titleHeight:e.querySelector('h2').getBoundingClientRect().height,title:e.querySelector('h2').textContent})")
a.set_viewport_size({"width":390,"height":844});shot(a,"before-atlas-long-home-390x844")
before["kanso"]=[]
for w,h in viewports:
 k.set_viewport_size({"width":w,"height":h});k.goto(kanso_url);k.wait_for_timeout(450)
 title=k.get_by_role("textbox",name="筆記標題",exact=True);title.click();title.press("Control+Home")
 item={"viewport":[w,h],"normal":title_geometry(k)}
 shot(k,f"before-kanso-title-{w}x{h}")
 item["fontBaseline"]=k.evaluate(font_rules);k.wait_for_timeout(150);item["font2"]=title_geometry(k);item["fontValidation"]=k.evaluate(font_validate)
 shot(k,f"before-kanso-title-{w}x{h}-font2")
 before["kanso"].append(item)
(E/"matched-before.json").write_text(json.dumps(before,ensure_ascii=False,indent=2)+"\n")
k.set_viewport_size({"width":1440,"height":900});k.goto(kanso_url);k.wait_for_timeout(400)
editor=k.get_by_role("textbox",name="筆記內容",exact=True);editor.click();editor.press("Control+Home");editor.press("Control+A")
before["kanso_select_all"]={"selection":k.evaluate("getSelection().toString()"),"body":editor.inner_text()};editor.press("ArrowRight")
k.get_by_role("textbox",name="筆記標題",exact=True).click();k.keyboard.press("Control+A");k.keyboard.insert_text("海風工作室｜明天的三件事");shot(k,"before-kanso-ordinary-title-1440x900");k.keyboard.press("Control+Z");assert k.get_by_role("textbox",name="筆記標題",exact=True).input_value()==INPUT["kansoTitle"];k.keyboard.press("Tab");k.wait_for_timeout(800)
k.goto("http://127.0.0.1:6552/?view=home");k.wait_for_timeout(500);shot(k,"before-kanso-home-1440x900")
k.set_viewport_size({"width":390,"height":844});shot(k,"before-kanso-home-390x844")
(E/"matched-before.json").write_text(json.dumps(before,ensure_ascii=False,indent=2)+"\n")
print({"baselineSetCollapsed":not before["atlas_after_single_set"]["addSetVisible"],"titleHeights":[[x["viewport"],x["normal"]["height"],x["font2"]["height"]] for x in before["kanso"]],"selectAllChars":len(before["kanso_select_all"]["selection"]),"bodyChars":len(before["kanso_select_all"]["body"])})
for ctx in contexts:ctx.close()
contexts.clear();print("BASELINE_STOPPED",stop_services())
start_stage("candidate","/tmp/atlas-v08/dist-iteration24-candidate","/tmp/kanso-v08/dist-iteration23-candidate")
ca=browser.new_context(viewport={"width":1440,"height":900});contexts.append(ca);a=ca.new_page()
a.goto("http://127.0.0.1:6551/");a.get_by_label("帳號",exact=True).fill(SETUP["name"]);a.get_by_label("密碼",exact=True).fill(SETUP["secret"]);a.get_by_role("button",name="登入",exact=True).click();a.wait_for_timeout(1600)
ck=browser.new_context(viewport={"width":1440,"height":900},permissions=["clipboard-read","clipboard-write"]);contexts.append(ck);k=ck.new_page();k.goto(kanso_url);k.wait_for_timeout(900)
print("CANDIDATE_UI_READY")
