from pathlib import Path
import asyncio,json,sys,re
from playwright.async_api import async_playwright
ROOT=Path('/home/nvidia/ping/productive-ui')
E=ROOT/'evidence/v08/actual-cold-252'
P=ROOT/'.artifacts/actual-cold-252'
async def shot(page,name):
 await page.screenshot(path=str(E/(name+'.png')),full_page=False)
 (E/(name+'.txt')).write_text(await page.locator('body').inner_text())
 print(name, (await page.locator('body').inner_text())[:13000])
async def main():
 async with async_playwright() as pw:
  browser=await pw.chromium.connect_over_cdp('http://127.0.0.1:25133')
  context=browser.contexts[0]
  context.set_default_timeout(8000)
  atlas=next(p for p in context.pages if p.url.startswith("http://127.0.0.1:25130"))
  await atlas.set_viewport_size({"width":1440,"height":900})
  original=await atlas.locator("textarea:visible").input_value()
  (E/"atlas-workout-notes-before.txt").write_text(original)
  await atlas.locator("textarea:visible").fill(original+"\nReview 252: existing workout notes remain editable.")
  await atlas.get_by_role("button",name="Save",exact=True).click()
  await atlas.wait_for_timeout(400)
  await atlas.get_by_label("Set 1 Total weight kg",exact=True).fill("abc")
  await atlas.get_by_label("Set 1 Total weight kg",exact=True).press("Tab")
  await atlas.get_by_role("button",name="Save changes",exact=True).click()
  await shot(atlas,"021-atlas-invalid-submit")
  await atlas.get_by_label("Set 1 Total weight kg",exact=True).fill("100")
  await atlas.get_by_label("Set 1 Total weight kg",exact=True).press("Tab")
  await atlas.get_by_label("Edit set 1",exact=True).click()
  await shot(atlas,"022-atlas-set-actions")
  kanso=next(p for p in context.pages if p.url.startswith("http://127.0.0.1:25131"))
  await kanso.set_viewport_size({"width":1440,"height":900})
  await kanso.get_by_role("button",name="kanso 筆記總覽",exact=True).click()
  await kanso.get_by_label("搜尋全部知識",exact=True).fill("如何留下")
  await kanso.wait_for_timeout(300)
  await kanso.locator("button:visible").filter(has_text=re.compile("^如何留下可用的工作筆記")).click()
  edit=kanso.get_by_label("筆記內容",exact=True)
  (E/"kanso-second-record-before.txt").write_text(await edit.inner_text())
  await edit.click()
  await edit.press("Control+End")
  await edit.press("Enter")
  await kanso.keyboard.insert_text("審閱 252：第二篇原有筆記可接續。")
  await kanso.wait_for_timeout(1100)
  await shot(kanso,"023-kanso-second-record")
asyncio.run(main())
