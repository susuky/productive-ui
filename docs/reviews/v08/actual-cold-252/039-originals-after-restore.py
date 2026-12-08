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
  menu=atlas.get_by_label("More actions for Bench Press",exact=True)
  await menu.click()
  details=menu.locator("..")
  print("BENCH ACTIONS",await details.inner_text())
  button=details.get_by_role("button",name=re.compile("images|attachments",re.I))
  print("ATTACHMENT ACTION COUNT",await button.count())
  await button.click()
  await atlas.get_by_role("button",name="Preview attachment bench-setup-avery.png",exact=True).click()
  await shot(atlas,"075-atlas-bench-original-restored")
  async with atlas.expect_download() as down:
   await atlas.get_by_label("Download original bench-setup-avery.png",exact=True).click()
  d=await down.value
  await d.save_as(str(E/"native/atlas-restored-bench-setup-avery.png"))
  await atlas.get_by_role("button",name="Close",exact=True).last.click()
  await atlas.get_by_role("button",name="Close",exact=True).click()
  await atlas.get_by_label("Back to list",exact=True).click()
  await atlas.get_by_text("Mixed C — travel gym, different plates",exact=True).click()
  print("FARMER ANCESTORS",await atlas.get_by_label("Analyze Farmers Walk",exact=True).evaluate("(e)=>Array.from((function*(x){for(let i=0;x&&i<9;i++,x=x.parentElement)yield x})(e)).map(x=>({tag:x.tagName,cls:x.className}))"))
  print("VISIBLE ATTACHMENT CONTROLS",await atlas.locator("[aria-label*=attachment]:visible").evaluate_all("(els)=>els.map(e=>({text:e.innerText,label:e.getAttribute('aria-label')}))"))
  kanso=next(p for p in context.pages if p.url.startswith("http://127.0.0.1:25135"))
  await kanso.set_viewport_size({"width":1440,"height":900})
  await kanso.get_by_role("button",name="設定",exact=True).click()
  async with kanso.expect_download(timeout=15000) as down:
   await kanso.get_by_role("button",name="匯出工作空間",exact=True).click()
  d=await down.value
  await d.save_as(str(E/"native/kanso-restored-next-edit.zip"))
  await shot(kanso,"076-kanso-restored-final-export")
asyncio.run(main())
