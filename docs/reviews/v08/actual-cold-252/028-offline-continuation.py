from pathlib import Path
import asyncio,json,sys,re
from playwright.async_api import async_playwright
ROOT=Path('/home/nvidia/ping/productive-ui')
E=ROOT/'evidence/v08/actual-cold-252'
P=ROOT/'.artifacts/actual-cold-252'
async def shot(page,name):
 await page.screenshot(path=str(E/(name+'.png')),full_page=False)
 (E/(name+'.txt')).write_text(await page.locator('body').inner_text())
 print(name, "saved; text chars", len(await page.locator('body').inner_text()))
async def main():
 async with async_playwright() as pw:
  browser=await pw.chromium.connect_over_cdp('http://127.0.0.1:25133')
  context=browser.contexts[0]
  context.set_default_timeout(8000)
  atlas=next(p for p in context.pages if p.url.startswith("http://127.0.0.1:25130"))
  kanso=next(p for p in context.pages if p.url.startswith("http://127.0.0.1:25131"))
  await atlas.set_viewport_size({"width":390,"height":844})
  await kanso.set_viewport_size({"width":1440,"height":900})
  await kanso.get_by_role("button",name="關閉",exact=True).click()
  await kanso.get_by_role("button",name="kanso 筆記總覽",exact=True).click()
  await kanso.get_by_label("搜尋全部知識",exact=True).fill("如何留下")
  await kanso.wait_for_timeout(250)
  await kanso.locator("button:visible").filter(has_text=re.compile("^如何留下可用的工作筆記")).click()
  await kanso.wait_for_timeout(400)
  await context.set_offline(True)
  result={}
  await atlas.get_by_label("Workout notes",exact=True).click()
  edit=atlas.locator("textarea:visible")
  av=await edit.input_value()
  await edit.fill(av+"\nReview 252: continued offline.")
  await atlas.get_by_role("button",name="Save",exact=True).click()
  await shot(atlas,"052-atlas-offline-save")
  edit=kanso.get_by_label("筆記內容",exact=True)
  result["kansoSecondEditSurvivedCold"]="審閱 252：第二篇原有筆記可接續。" in await edit.inner_text()
  await edit.click()
  await edit.press("Control+End")
  await edit.press("Enter")
  await kanso.keyboard.insert_text("審閱 252：離線接續並等待同步。")
  await kanso.wait_for_timeout(800)
  await shot(kanso,"053-kanso-offline-edit")
  for page,name in [(atlas,"atlas"),(kanso,"kanso")]:
   try:
    await page.reload(wait_until="domcontentloaded",timeout=15000)
    await page.wait_for_timeout(800)
    result[name+"OfflineReload"]=True
   except Exception as exc:
    result[name+"OfflineReload"]=False
    result[name+"OfflineReloadError"]=str(exc)[:250]
  await shot(atlas,"054-atlas-offline-reload")
  await shot(kanso,"055-kanso-offline-reload")
  if await atlas.get_by_role("button",name="Workout notes",exact=True).is_visible():
   await atlas.get_by_role("button",name="Workout notes",exact=True).click()
   result["atlasOfflineTextRetained"]="Review 252: continued offline." in await atlas.locator("textarea:visible").input_value()
   await atlas.get_by_role("button",name="Close",exact=True).click()
  else: result["atlasOfflineTextRetained"]=False
  if await kanso.get_by_label("筆記內容",exact=True).is_visible():
   result["kansoOfflineTextRetained"]="審閱 252：離線接續並等待同步。" in await kanso.get_by_label("筆記內容",exact=True).inner_text()
  else: result["kansoOfflineTextRetained"]=False
  await context.set_offline(False)
  await atlas.wait_for_timeout(2000)
  await shot(atlas,"056-atlas-online-again")
  await shot(kanso,"057-kanso-online-again")
  (E/"offline-results.json").write_text(json.dumps(result,ensure_ascii=False,indent=2))
  print("OFFLINE RESULTS",result)
asyncio.run(main())
