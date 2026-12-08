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
  kanso=next(p for p in context.pages if p.url.startswith("http://127.0.0.1:25131"))
  await kanso.set_viewport_size({"width":1440,"height":900})
  await kanso.get_by_role("button",name="快速記錄",exact=True).click()
  await shot(kanso,"025-kanso-native-draft")
  print("DRAFT VISIBLE",await kanso.locator("input:visible,textarea:visible,button:visible").evaluate_all("(els)=>els.map(e=>({tag:e.tagName,text:(e.innerText||'').slice(0,100),label:e.getAttribute('aria-label'),placeholder:e.placeholder,value:e.value}))"))
  atlas=next(p for p in context.pages if p.url.startswith("http://127.0.0.1:25130"))
  await atlas.set_viewport_size({"width":1440,"height":900})
  await atlas.get_by_label("Edit set 1",exact=True).click()
  await atlas.get_by_text("Delete set",exact=True).click()
  await shot(atlas,"024-atlas-delete-set")
  print("ATLAS VISIBLE",await atlas.locator("button:visible").evaluate_all("(els)=>els.map(e=>({text:e.innerText,label:e.getAttribute('aria-label')}))"))
  if await atlas.get_by_text("Undo",exact=True).count():
   await atlas.get_by_text("Undo",exact=True).click()
   await shot(atlas,"026-atlas-delete-undone")
asyncio.run(main())
