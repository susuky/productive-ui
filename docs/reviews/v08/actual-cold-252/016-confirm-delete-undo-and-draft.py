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
  await atlas.set_viewport_size({"width":1440,"height":900})
  await atlas.get_by_role("button",name="Delete",exact=True).click()
  await shot(atlas,"029-atlas-set-deleted")
  print("AFTER DELETE",(await atlas.locator("body").inner_text())[-1800:])
  await atlas.get_by_role("button",name="Undo",exact=True).click()
  await shot(atlas,"030-atlas-set-undo")
  print("RESTORED",await atlas.get_by_label("Set 1 Total weight kg",exact=True).input_value())
  await atlas.get_by_label("Back to list",exact=True).click()
  await shot(atlas,"031-atlas-workouts-list")
  print("WORKOUTS",(await atlas.locator("body").inner_text())[-3000:])
  kanso=next(p for p in context.pages if p.url.startswith("http://127.0.0.1:25131"))
  await kanso.set_viewport_size({"width":390,"height":844})
  await kanso.get_by_label("快速記錄內容",exact=True).press("Control+End")
  await kanso.keyboard.insert_text("\n審閱 252：保持未送出的草稿。")
  print("DIALOGS",await kanso.locator("[role=dialog]:visible").count())
  print("ANCESTOR",await kanso.get_by_label("快速記錄內容",exact=True).evaluate("(e)=>Array.from((function*(x){for(let i=0;x&&i<4;i++,x=x.parentElement)yield x})(e)).map(x=>({tag:x.tagName,cls:x.className,role:x.getAttribute('role')}))"))
  await shot(kanso,"032-kanso-unsaved-appended")
asyncio.run(main())
