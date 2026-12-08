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
  (E/"native").mkdir(exist_ok=True)
  kanso=next(p for p in context.pages if p.url.startswith("http://127.0.0.1:25131"))
  await kanso.set_viewport_size({"width":1440,"height":900})
  if not await kanso.get_by_role("button",name="下載圖片",exact=True).is_visible():
   await kanso.get_by_alt_text("workshop-layout.png",exact=True).click()
  async with kanso.expect_download() as down:
   await kanso.get_by_role("button",name="下載圖片",exact=True).click()
  d=await down.value
  await d.save_as(str(E/"native/kanso-workshop-layout.png"))
  async with kanso.expect_download() as down:
   await kanso.get_by_label("下載附件 material-budget.csv",exact=True).click()
  d=await down.value
  await d.save_as(str(E/"native/kanso-material-budget.csv"))
  print("KANSO native downloads complete")
  atlas=next(p for p in context.pages if p.url.startswith("http://127.0.0.1:25130"))
  await atlas.set_viewport_size({"width":1440,"height":900})
  await atlas.get_by_role("button",name="Close",exact=True).click()
  await atlas.get_by_label("Back to list",exact=True).click()
  await atlas.get_by_text("Lower A — the quiet rack before sunrise",exact=True).click()
  await atlas.get_by_label("Edit set 1",exact=True).first.click()
  await atlas.get_by_label("Images and videos for set 1",exact=True).first.click()
  await shot(atlas,"042-atlas-lower-original")
  print("LOWER ORIGINAL",(await atlas.locator("body").inner_text())[-1200:])
  print("LOWER ORIGINAL BUTTONS",await atlas.locator("button:visible,a:visible,img:visible").evaluate_all("(els)=>els.slice(-18).map(e=>({tag:e.tagName,text:(e.innerText||'').slice(0,70),label:e.getAttribute('aria-label'),alt:e.alt,href:e.getAttribute('href'),src:e.getAttribute('src')}))"))
asyncio.run(main())
