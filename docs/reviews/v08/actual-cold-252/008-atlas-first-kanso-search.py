from pathlib import Path
import asyncio,json,sys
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
  await atlas.get_by_role("link",name="Today",exact=True).click()
  await atlas.wait_for_timeout(500)
  await shot(atlas,"013-atlas-home-1440")
  await atlas.set_viewport_size({"width":390,"height":844})
  await shot(atlas,"014-atlas-home-390")
  kanso=next(p for p in context.pages if p.url.startswith("http://127.0.0.1:25131"))
  await kanso.set_viewport_size({"width":1440,"height":900})
  await kanso.get_by_label("搜尋全部知識",exact=True).fill("訪談")
  await kanso.wait_for_timeout(400)
  await shot(kanso,"015-kanso-search")
  print("KANSO VISIBLE",await kanso.locator("button:visible,input:visible,textarea:visible").evaluate_all("(els)=>els.map(e=>({tag:e.tagName,text:(e.innerText||'').slice(0,150),label:e.getAttribute('aria-label'),title:e.title}))"))
asyncio.run(main())
