home_checks=[]
short_title="港邊晨練｜前蹲與划船"
for title_mode,title_value in [("short",short_title),("long",INPUT["atlasTitle"])]:
 a.set_viewport_size({"width":1440,"height":900});a.goto(ordinary_atlas_url);a.reload();a.wait_for_timeout(350)
 a.get_by_role("button",name="當日筆記與訓練設定",exact=True).click();a.get_by_label("訓練名稱（選填）",exact=True).fill(title_value);a.get_by_role("button",name="儲存",exact=True).click()
 a.get_by_role("link",name="今日",exact=True).click();a.wait_for_timeout(350)
 for w,h in viewports:
  a.set_viewport_size({"width":w,"height":h});a.reload();a.wait_for_timeout(400)
  for enlarged in [False,True]:
   entry={"titleMode":title_mode,"viewport":[w,h],"font2":enlarged}
   if enlarged:entry["fontBaseline"]=a.evaluate(font_rules);a.wait_for_timeout(100);entry["fontValidation"]=a.evaluate(font_validate)
   metric=a.locator('[data-overview-metric="recovery"]')
   entry["recovery"]=metric.inner_text();entry["dateLink"]=metric.get_attribute("href")
   entry["card"]=a.locator(".today-workout").evaluate("e=>({height:e.getBoundingClientRect().height,titleHeight:e.querySelector('h2').getBoundingClientRect().height,title:e.querySelector('h2').textContent,buttonTop:e.querySelector('.btn.primary').getBoundingClientRect().top})")
   entry["audit"]=a.evaluate(audit_function,{})
   assert "74" in entry["recovery"] and "上次 12/04" in entry["recovery"] and "今日待同步" in entry["recovery"]
   assert "date=2026-12-04" in entry["dateLink"] and entry["card"]["title"]==title_value
   assert not entry["audit"]["findings"]
   shot(a,f"final-atlas-home-{title_mode}-{w}x{h}"+("-font2" if enlarged else ""))
   home_checks.append(entry)
   (E/"final-atlas-home-validation.json").write_text(json.dumps(home_checks,ensure_ascii=False,indent=2)+"\n")
a.set_viewport_size({"width":1440,"height":900});a.goto(ordinary_atlas_url);a.reload();a.wait_for_timeout(300);a.get_by_role("button",name="當日筆記與訓練設定",exact=True).click();a.get_by_label("訓練名稱（選填）",exact=True).fill(short_title);a.get_by_role("button",name="儲存",exact=True).click();a.get_by_role("link",name="今日",exact=True).click()
a.locator('[data-overview-metric="recovery"]').click();a.wait_for_timeout(400);assert "date=2026-12-04" in a.url
shot(a,"final-atlas-previous-recovery-link");a.get_by_role("link",name="今日",exact=True).click()
import datetime
recovery_state_checks=[]
for state,fixed in [("current","2026-12-04T12:00:00+00:00"),("absent","2020-01-01T12:00:00+00:00")]:
 cx=browser.new_context(viewport={"width":1440,"height":900});contexts.append(cx);px=cx.new_page();px.set_default_timeout(7000);px.clock.set_fixed_time(datetime.datetime.fromisoformat(fixed))
 px.goto("http://127.0.0.1:6551");px.get_by_label("帳號",exact=False).fill(SETUP["name"]);px.get_by_label("密碼",exact=False).fill(SETUP["secret"]);px.get_by_role("button",name="登入",exact=True).click();px.wait_for_timeout(1400)
 for w,h in [(1440,900),(390,420)]:
  px.set_viewport_size({"width":w,"height":h});px.reload();px.wait_for_timeout(400)
  for enlarged in [False,True]:
   entry={"state":state,"fixedClientDate":fixed,"method":"Fresh context; only browser Date fixed. Existing synthetic stored records unchanged.","viewport":[w,h],"font2":enlarged}
   if enlarged:entry["fontBaseline"]=px.evaluate(font_rules);px.wait_for_timeout(100);entry["fontValidation"]=px.evaluate(font_validate)
   metric=px.locator('[data-overview-metric="recovery"]');entry["text"]=metric.inner_text();entry["value"]=metric.locator("strong").inner_text();entry["link"]=metric.get_attribute("href")
   if state=="current":assert "74" in entry["value"] and "上次" not in entry["text"] and "date=2026-12-04" in entry["link"]
   else:assert entry["value"].strip()=="—" and "上次" not in entry["text"]
   shot(px,f"final-atlas-recovery-{state}-{w}x{h}"+("-font2" if enlarged else ""))
   recovery_state_checks.append(entry)
   (E/"recovery-state-validation.json").write_text(json.dumps(recovery_state_checks,ensure_ascii=False,indent=2)+"\n")
print({"homeStates":len(home_checks),"recoveryStates":recovery_state_checks,"finalAtlasTypecheck":typecheck_proc2.poll()})
