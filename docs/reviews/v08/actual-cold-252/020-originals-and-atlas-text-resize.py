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
  kanso=next(p for p in context.pages if p.url.startswith("http://127.0.0.1:25131"))
  await kanso.set_viewport_size({"width":1440,"height":900})
  await kanso.get_by_alt_text("workshop-layout.png",exact=True).scroll_into_view_if_needed()
  await shot(kanso,"039-kanso-original-image")
  await kanso.get_by_alt_text("workshop-layout.png",exact=True).click()
  await shot(kanso,"040-kanso-original-viewer")
  print("KANSO VIEWER",(await kanso.locator("body").inner_text())[-1600:])
  print("KANSO LAST BUTTONS",await kanso.locator("button:visible,a:visible").evaluate_all("(els)=>els.slice(-20).map(e=>({tag:e.tagName,text:(e.innerText||'').slice(0,80),label:e.getAttribute('aria-label'),href:e.getAttribute('href'),download:e.getAttribute('download')}))"))
  atlas=next(p for p in context.pages if p.url.startswith("http://127.0.0.1:25130"))
  await atlas.set_viewport_size({"width":390,"height":844})
  await atlas.locator("textarea:visible").evaluate("(field)=>{const root=field.closest('.modal-content');window.__cold252Fonts=[root,...root.querySelectorAll('*')].map(e=>({e,size:getComputedStyle(e).fontSize,old:e.style.getPropertyValue('font-size'),priority:e.style.getPropertyPriority('font-size')}));for(const x of window.__cold252Fonts)x.e.style.setProperty('font-size',(parseFloat(x.size)*2)+'px','important')}")
  await shot(atlas,"041-atlas-notes-2x-text")
  note=atlas.locator("textarea:visible")
  before=await note.input_value()
  await note.press("Control+End")
  await atlas.keyboard.insert_text("Undo")
  await note.press("Control+Z")
  print("ATLAS2X UNDO",await note.input_value()==before)
  await atlas.evaluate("()=>{for(const x of window.__cold252Fonts){if(x.old)x.e.style.setProperty('font-size',x.old,x.priority);else x.e.style.removeProperty('font-size')}delete window.__cold252Fonts}")
  await atlas.get_by_role("button",name="Close",exact=True).click()
  await atlas.get_by_label("Back to list",exact=True).click()
  await atlas.get_by_text("Cold205 — low-bar squat progression",exact=True).click()
  await atlas.get_by_label("Edit set 1",exact=True).click()
  await atlas.get_by_label("Images and videos for set 1",exact=True).click()
  await shot(atlas,"038-atlas-originals")
  print("ATLAS GALLERY",(await atlas.locator("body").inner_text())[-1800:])
asyncio.run(main())
