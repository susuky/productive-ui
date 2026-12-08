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
  browser=await pw.chromium.connect_over_cdp('http://127.0.0.1:25137')
  context=browser.contexts[0]
  context.set_default_timeout(8000)
  atlas=next(p for p in context.pages if p.url.startswith("http://127.0.0.1:25134"))
  await atlas.set_viewport_size({"width":1440,"height":900})
  await atlas.get_by_label("Workout notes",exact=True).click()
  print("ATLAS CURRENT NOTES TAIL",(await atlas.locator("textarea:visible").input_value())[-600:])
  await atlas.get_by_role("button",name="Close",exact=True).click()
  kanso=next(p for p in context.pages if p.url.startswith("http://127.0.0.1:25135"))
  await kanso.set_viewport_size({"width":1440,"height":900})
  print("KANSO CURRENT TITLE",await kanso.get_by_label("筆記標題",exact=True).input_value())
  print("KANSO CURRENT TAIL",(await kanso.get_by_label("筆記內容",exact=True).inner_text())[-800:])
  print("KANSO STATUS",await kanso.locator("button:visible").evaluate_all("(els)=>els.map(e=>e.getAttribute('aria-label')).filter(x=>x&&(/同步|儲存|連線/.test(x)))"))
  await shot(kanso,"073-kanso-settled-observation")
asyncio.run(main())
