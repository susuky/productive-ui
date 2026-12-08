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
  async with atlas.expect_download() as down:
   await atlas.get_by_label("Download original squat-setup-205.png",exact=True).click()
  d=await down.value
  await d.save_as(str(E/"native/atlas-squat-setup-205.png"))
  await atlas.get_by_role("button",name="Close",exact=True).last.click()
  await atlas.get_by_role("button",name="Close",exact=True).click()
  await atlas.get_by_label("Back to list",exact=True).click()
  await atlas.get_by_text("Lower A — leave this plan unfinished",exact=True).click()
  await shot(atlas,"047-atlas-before-cold")
  kanso=next(p for p in context.pages if p.url.startswith("http://127.0.0.1:25131"))
  await kanso.set_viewport_size({"width":1440,"height":900})
  print("KANSO retained unsent draft",await kanso.get_by_label("快速記錄內容",exact=True).input_value())
  before={"atlasUrl":atlas.url,"kansoUrl":kanso.url,"kansoDraft":await kanso.get_by_label("快速記錄內容",exact=True).input_value(),"noteFiles":await kanso.locator("dialog[open]").inner_text()}
  (E/"before-cold.json").write_text(json.dumps(before,ensure_ascii=False,indent=2))
  client=await context.new_cdp_session(atlas)
  try:
   await client.send("Browser.close")
   print("CDP Browser.close acknowledged")
  except Exception as exc:
   print("CDP Browser.close ended connection",type(exc).__name__)
asyncio.run(main())
