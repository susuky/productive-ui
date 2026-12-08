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
  await atlas.get_by_label("Set 1 Total weight kg",exact=True).fill("abc")
  await atlas.get_by_label("Set 1 Total weight kg",exact=True).press("Tab")
  await shot(atlas,"018-atlas-invalid-weight")
  await atlas.get_by_label("Set 1 Total weight kg",exact=True).fill("100")
  await atlas.get_by_label("Set 1 Total weight kg",exact=True).press("Tab")
  await atlas.get_by_label("Workout notes",exact=True).click()
  await shot(atlas,"019-atlas-workout-notes")
  print("ATLAS NOTE FIELDS",await atlas.locator("textarea:visible,input:visible,button:visible").evaluate_all("(els)=>els.map(e=>({tag:e.tagName,text:(e.innerText||'').slice(0,80),label:e.getAttribute('aria-label'),placeholder:e.placeholder,value:e.value}))"))
  kanso=next(p for p in context.pages if p.url.startswith("http://127.0.0.1:25131"))
  await kanso.set_viewport_size({"width":1440,"height":900})
  edit=kanso.get_by_label("筆記內容",exact=True)
  original=await edit.inner_text()
  (E/"kanso-first-record-before.txt").write_text(original)
  await edit.click()
  await edit.press("Control+End")
  await edit.press("Enter")
  await kanso.keyboard.insert_text("審閱 252：誤輸入，將復原。")
  await kanso.get_by_role("button",name="復原",exact=True).click()
  undo_text=await edit.inner_text()
  print("KANSO UNDO removed mistake", "審閱 252：誤輸入" not in undo_text)
  await edit.click()
  await edit.press("Control+End")
  await edit.press("Enter")
  await kanso.keyboard.insert_text("審閱 252：原有訪談內容可繼續編輯。")
  await kanso.wait_for_timeout(1300)
  print("KANSO SAVE",await kanso.locator("button[aria-label='已同步']:visible").count())
  await shot(kanso,"020-kanso-edit-undo-save")
asyncio.run(main())
