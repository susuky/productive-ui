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
  await atlas.get_by_role("button",name="Preview attachment squat-setup-205.png",exact=True).click()
  await shot(atlas,"046-atlas-original-preview")
  print("PREVIEW TAIL",(await atlas.locator("body").inner_text())[-700:])
  print("PREVIEW CONTROLS",await atlas.locator("button:visible,a:visible").evaluate_all("(els)=>els.slice(-12).map(e=>({tag:e.tagName,text:e.innerText,label:e.getAttribute('aria-label'),href:e.getAttribute('href')}))"))
  print("NATIVE IMAGE",await atlas.locator("img:visible").evaluate_all("(els)=>els.map(e=>({alt:e.alt,width:e.naturalWidth,height:e.naturalHeight,complete:e.complete}))"))
asyncio.run(main())
