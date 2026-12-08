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
  atlas=next(p for p in context.pages if p.url.startswith("http://127.0.0.1:25130"))
  await atlas.set_viewport_size({"width":1440,"height":900})
  await atlas.get_by_text("從完整備份還原",exact=True).click()
  print("RESTORE",await atlas.locator("input:visible,button:visible").evaluate_all("(els)=>els.map(e=>({tag:e.tagName,type:e.type,text:e.innerText,label:e.getAttribute('aria-label')}))"))
  kanso=next(p for p in context.pages if p.url.startswith("http://127.0.0.1:25131"))
  await kanso.set_viewport_size({"width":1440,"height":900})
  await kanso.get_by_role("button",name="kanso 筆記總覽",exact=True).click()
  await shot(kanso,"009-kanso-overview-1440")
  await kanso.set_viewport_size({"width":390,"height":844})
  await shot(kanso,"010-kanso-overview-390")
asyncio.run(main())
