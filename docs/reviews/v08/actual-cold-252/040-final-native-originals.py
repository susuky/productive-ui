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
  block=atlas.locator("section.block-panel").filter(has=atlas.get_by_label("Analyze Farmers Walk",exact=True))
  await block.get_by_label("Edit set 1",exact=True).click()
  await block.get_by_label("Images and videos for set 1",exact=True).click()
  await atlas.get_by_role("button",name="Preview attachment hotel-carry-route-avery.png",exact=True).click()
  await shot(atlas,"077-atlas-travel-original-restored")
  async with atlas.expect_download() as down:
   await atlas.get_by_label("Download original hotel-carry-route-avery.png",exact=True).click()
  d=await down.value
  await d.save_as(str(E/"native/atlas-restored-hotel-carry-route-avery.png"))
  await atlas.get_by_role("button",name="Close",exact=True).last.click()
  await atlas.get_by_role("button",name="Close",exact=True).click()
  await atlas.get_by_role("link",name="Data and settings",exact=True).click()
  async with atlas.expect_download(timeout=15000) as down:
   await atlas.get_by_role("button",name="Create backup",exact=True).click()
  d=await down.value
  await d.save_as(str(E/"native/atlas-restored-next-edit.atlas"))
  kanso=next(p for p in context.pages if p.url.startswith("http://127.0.0.1:25135"))
  await kanso.set_viewport_size({"width":1440,"height":900})
  await kanso.get_by_role("button",name="kanso 筆記總覽",exact=True).click()
  await kanso.get_by_label("搜尋全部知識",exact=True).fill("還沒整理完")
  await kanso.wait_for_timeout(300)
  await kanso.locator("button:visible").filter(has_text=re.compile("^還沒整理完的想法")).click()
  link=kanso.get_by_label("下載附件 original-unsaved-draft-attachment.txt",exact=True)
  await link.wait_for(state="visible")
  async with kanso.expect_download() as down:
   await link.click()
  d=await down.value
  await d.save_as(str(E/"native/kanso-restored-original-unsaved-draft-attachment.txt"))
  await shot(kanso,"078-kanso-restored-draft-original-download")
  await kanso.get_by_role("button",name="kanso 筆記總覽",exact=True).click()
  await kanso.get_by_label("搜尋全部知識",exact=True).fill("春季修繕課程")
  await kanso.wait_for_timeout(300)
  await kanso.locator("button:visible").filter(has_text=re.compile("^春季修繕課程｜六月工作方案")).click()
  img=kanso.get_by_alt_text("workshop-layout.png",exact=True)
  await img.wait_for(state="visible")
  await img.scroll_into_view_if_needed()
  await shot(kanso,"079-kanso-restored-original-image")
  await img.click()
  async with kanso.expect_download() as down:
   await kanso.get_by_role("button",name="下載圖片",exact=True).click()
  d=await down.value
  await d.save_as(str(E/"native/kanso-restored-workshop-layout.png"))
  async with kanso.expect_download() as down:
   await kanso.get_by_label("下載附件 material-budget.csv",exact=True).click()
  d=await down.value
  await d.save_as(str(E/"native/kanso-restored-material-budget.csv"))
  print("FINAL ORIGINAL DOWNLOADS AND ATLAS EXPORT COMPLETE")
asyncio.run(main())
