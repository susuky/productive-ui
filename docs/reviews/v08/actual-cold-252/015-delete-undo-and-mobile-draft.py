from pathlib import Path
import asyncio,json,sys,re
from playwright.async_api import async_playwright
ROOT=Path('/home/nvidia/ping/productive-ui')
E=ROOT/'evidence/v08/actual-cold-252'
P=ROOT/'.artifacts/actual-cold-252'
async def shot(page,name):
 await page.screenshot(path=str(E/(name+'.png')),full_page=False)
 (E/(name+'.txt')).write_text(await page.locator('body').inner_text())
 print(name, (await page.locator('body').inner_text())[:1800], "\\n…END…\\n", (await page.locator('body').inner_text())[-1200:])
async def main():
 async with async_playwright() as pw:
  browser=await pw.chromium.connect_over_cdp('http://127.0.0.1:25133')
  context=browser.contexts[0]
  context.set_default_timeout(8000)
  atlas=next(p for p in context.pages if p.url.startswith("http://127.0.0.1:25130"))
  await atlas.set_viewport_size({"width":1440,"height":900})
  if not await atlas.get_by_text("Delete set",exact=True).is_visible():
   await atlas.get_by_label("Edit set 1",exact=True).click()
  print("SET ACTION DOM",await atlas.locator("button:visible,[role=menuitem]:visible").evaluate_all("(els)=>els.map(e=>({tag:e.tagName,role:e.getAttribute('role'),text:e.innerText,label:e.getAttribute('aria-label')}))"))
  await atlas.get_by_text("Delete set",exact=True).click()
  await shot(atlas,"024-atlas-delete-set")
  if await atlas.get_by_text("Undo",exact=True).is_visible():
   await atlas.get_by_text("Undo",exact=True).click()
   await shot(atlas,"026-atlas-delete-undone")
  kanso=next(p for p in context.pages if p.url.startswith("http://127.0.0.1:25131"))
  await kanso.set_viewport_size({"width":390,"height":844})
  await shot(kanso,"027-kanso-draft-390")
  await kanso.set_viewport_size({"width":320,"height":740})
  await shot(kanso,"028-kanso-draft-320")
  print("KANSO DRAFT CONTROLS",await kanso.get_by_label("快速記錄內容",exact=True).input_value())
asyncio.run(main())
