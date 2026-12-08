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
  await atlas.get_by_role("button",name="Close",exact=True).click()
  await atlas.get_by_label("Back to list",exact=True).click()
  await atlas.get_by_text("Cold205 — low-bar squat progression",exact=True).click()
  await atlas.get_by_role("button",name="More actions",exact=True).click()
  await shot(atlas,"043-atlas-workout-actions")
  print("ATLAS WORKOUT MENU",(await atlas.locator("body").inner_text())[-2200:])
  print("ATLAS MENU CONTROLS",await atlas.locator("button:visible,a:visible").evaluate_all("(els)=>els.map(e=>({text:(e.innerText||'').slice(0,80),label:e.getAttribute('aria-label'),role:e.getAttribute('role')}))"))
  kanso=next(p for p in context.pages if p.url.startswith("http://127.0.0.1:25131"))
  await kanso.set_viewport_size({"width":1440,"height":900})
  await kanso.get_by_role("button",name="快速記錄",exact=True).click()
  print("KANSO BEFORE COLD DRAFT",await kanso.get_by_label("快速記錄內容",exact=True).input_value())
  await shot(kanso,"044-kanso-before-cold")
asyncio.run(main())
