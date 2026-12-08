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
  await atlas.locator("details").filter(has_text="從完整備份還原").locator("input[type=file]").set_input_files("/home/nvidia/ping/productive-ui/evidence/v08/atlas-cold-205/native/clean-authored-full.atlas")
  await atlas.wait_for_timeout(800)
  await shot(atlas,"011-atlas-restore-preview")
  print("VISIBLE",await atlas.locator("button:visible,input:visible").evaluate_all("(els)=>els.map(e=>({tag:e.tagName,type:e.type,text:e.innerText,label:e.getAttribute('aria-label')}))"))
asyncio.run(main())
