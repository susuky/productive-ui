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
  atlas=await context.new_page()
  await atlas.set_viewport_size({"width":1440,"height":900})
  await atlas.goto("http://127.0.0.1:25130")
  await atlas.wait_for_timeout(1500)
  await shot(atlas,"001-atlas-entry-1440")
  await atlas.set_viewport_size({"width":390,"height":844})
  await shot(atlas,"002-atlas-entry-390")
  kanso=await context.new_page()
  await kanso.set_viewport_size({"width":1440,"height":900})
  await kanso.goto("http://127.0.0.1:25131")
  await kanso.wait_for_timeout(1800)
  await shot(kanso,"003-kanso-entry-1440")
  await kanso.set_viewport_size({"width":390,"height":844})
  await shot(kanso,"004-kanso-entry-390")
asyncio.run(main())
