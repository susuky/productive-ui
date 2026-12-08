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
  await atlas.set_viewport_size({"width":390,"height":844})
  await atlas.get_by_label("Workout notes",exact=True).click()
  print("ATLAS NOTE ANCESTOR",await atlas.locator("textarea:visible").evaluate("(e)=>Array.from((function*(x){for(let i=0;x&&i<5;i++,x=x.parentElement)yield x})(e)).map(x=>({tag:x.tagName,cls:x.className,role:x.getAttribute('role')}))"))
  await atlas.get_by_label("Close",exact=True).click()
  await atlas.get_by_label("Back to list",exact=True).click()
  await atlas.get_by_text("Cold205 — low-bar squat progression",exact=True).click()
  await atlas.get_by_label("Edit set 1",exact=True).click()
  await atlas.get_by_label("Images and videos for set 1",exact=True).click()
  await shot(atlas,"038-atlas-originals")
  print("ATLAS GALLERY",(await atlas.locator("body").inner_text())[-1800:])
  print("ATLAS GALLERY LINKS",await atlas.locator("a:visible,img:visible,button:visible").evaluate_all("(els)=>els.map(e=>({tag:e.tagName,text:(e.innerText||'').slice(0,90),label:e.getAttribute('aria-label'),alt:e.alt,href:e.getAttribute('href')}))"))
  kanso=next(p for p in context.pages if p.url.startswith("http://127.0.0.1:25131"))
  await kanso.set_viewport_size({"width":1440,"height":900})
  await kanso.get_by_alt_text("workshop-layout.png",exact=True).scroll_into_view_if_needed()
  await shot(kanso,"039-kanso-original-image")
  await kanso.get_by_alt_text("workshop-layout.png",exact=True).click()
  await shot(kanso,"040-kanso-original-viewer")
  print("KANSO VIEWER",(await kanso.locator("body").inner_text())[-1600:])
  print("KANSO VIEWER BUTTONS",await kanso.locator("button:visible,a:visible").evaluate_all("(els)=>els.map(e=>({tag:e.tagName,text:(e.innerText||'').slice(0,80),label:e.getAttribute('aria-label'),href:e.getAttribute('href'),download:e.getAttribute('download')}))"))
asyncio.run(main())
