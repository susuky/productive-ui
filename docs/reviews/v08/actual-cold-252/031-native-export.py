from pathlib import Path
import asyncio,json,sys,re
from playwright.async_api import async_playwright
ROOT=Path('/home/nvidia/ping/productive-ui')
E=ROOT/'evidence/v08/actual-cold-252'
P=ROOT/'.artifacts/actual-cold-252'
async def shot(page,name):
 await page.screenshot(path=str(E/(name+'.png')),full_page=False,timeout=30000)
 (E/(name+'.txt')).write_text(await page.locator('body').inner_text())
 print(name, "saved; text chars", len(await page.locator('body').inner_text()))
async def main():
 async with async_playwright() as pw:
  browser=await pw.chromium.connect_over_cdp('http://127.0.0.1:25133')
  context=browser.contexts[0]
  context.set_default_timeout(8000)
  atlas=next(p for p in context.pages if p.url.startswith("http://127.0.0.1:25130"))
  await atlas.set_viewport_size({"width":1440,"height":900})
  await atlas.get_by_role("link",name="Data and settings",exact=True).click()
  await atlas.get_by_role("button",name="Create backup",exact=True).click()
  await atlas.wait_for_timeout(1400)
  await shot(atlas,"058-atlas-native-backup")
  print("BACKUP",(await atlas.locator("body").inner_text())[-1800:])
  async with atlas.expect_download() as down:
   await atlas.get_by_role("button",name="Download",exact=True).first.click()
  d=await down.value
  await d.save_as(str(E/"native/atlas-after-review.atlas"))
  print("ATLAS EXPORTED",d.suggested_filename)
  kanso=next(p for p in context.pages if p.url.startswith("http://127.0.0.1:25131"))
  await kanso.set_viewport_size({"width":1440,"height":900})
  await kanso.get_by_role("button",name="設定",exact=True).click()
  await shot(kanso,"059-kanso-settings")
  print("KANSO SETTINGS",(await kanso.locator("body").inner_text())[-4500:])
asyncio.run(main())
