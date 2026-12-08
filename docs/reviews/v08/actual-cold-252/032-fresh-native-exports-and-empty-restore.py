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
  old=E/"native/atlas-after-review.atlas"
  if old.exists(): old.rename(E/"native/atlas-backup-list-download.atlas")
  atlas=next(p for p in context.pages if p.url.startswith("http://127.0.0.1:25130"))
  await atlas.set_viewport_size({"width":1440,"height":900})
  async with atlas.expect_download(timeout=15000) as down:
   await atlas.get_by_role("button",name="Create backup",exact=True).click()
  d=await down.value
  await d.save_as(str(E/"native/atlas-after-review.atlas"))
  print("ATLAS FRESH EXPORT",d.suggested_filename)
  kanso=next(p for p in context.pages if p.url.startswith("http://127.0.0.1:25131"))
  await kanso.set_viewport_size({"width":1440,"height":900})
  async with kanso.expect_download(timeout=15000) as down:
   await kanso.get_by_role("button",name="匯出工作空間",exact=True).click()
  d=await down.value
  await d.save_as(str(E/"native/kanso-after-review.zip"))
  print("KANSO FRESH EXPORT",d.suggested_filename)
  await shot(kanso,"060-kanso-native-export")
  rb=await pw.chromium.connect_over_cdp("http://127.0.0.1:25137")
  rc=rb.contexts[0]
  ra=await rc.new_page()
  await ra.set_viewport_size({"width":1440,"height":900})
  await ra.goto("http://127.0.0.1:25134")
  await ra.locator("input[name=name]").fill("Restore review 252")
  auth=json.loads((P/"atlas-restore-state/access-private.json").read_text())
  await ra.locator("input[name=secret]").fill(auth["accessCode"])
  await ra.get_by_role("button",name="登入",exact=True).click()
  await ra.wait_for_timeout(700)
  await shot(ra,"061-atlas-fresh-restore-empty")
  rk=await rc.new_page()
  await rk.set_viewport_size({"width":1440,"height":900})
  await rk.goto("http://127.0.0.1:25135")
  await rk.wait_for_timeout(700)
  await shot(rk,"062-kanso-fresh-restore-empty")
asyncio.run(main())
