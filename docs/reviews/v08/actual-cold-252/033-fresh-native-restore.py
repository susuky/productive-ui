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
  await atlas.get_by_role("link",name="資料與設定",exact=True).click()
  await atlas.get_by_text("從完整備份還原",exact=True).click()
  await atlas.locator("details").filter(has_text="從完整備份還原").locator("input[type=file]").set_input_files(str(E/"native/atlas-after-review.atlas"))
  await atlas.wait_for_timeout(300)
  await atlas.get_by_role("button",name="確認還原或接續",exact=True).click()
  await atlas.wait_for_timeout(1500)
  await shot(atlas,"063-atlas-fresh-native-restored")
  print("ATLAS RESTORE RESULT",(await atlas.locator("body").inner_text())[-1600:])
  kanso=next(p for p in context.pages if p.url.startswith("http://127.0.0.1:25135"))
  await kanso.set_viewport_size({"width":1440,"height":900})
  await kanso.locator("#workspace-import-files").set_input_files(str(E/"native/kanso-after-review.zip"))
  await kanso.wait_for_timeout(1800)
  await shot(kanso,"064-kanso-fresh-native-restored")
  print("KANSO RESTORE RESULT",(await kanso.locator("body").inner_text())[-900:])
  await kanso.get_by_role("button",name="快速記錄",exact=True).click()
  draft=await kanso.get_by_label("快速記錄內容",exact=True).input_value()
  result={"kansoRestoredDraft":draft,"kansoDraftFileVisible":"original-unsaved-draft-attachment.txt" in await kanso.locator("dialog[open]").inner_text()}
  await shot(kanso,"065-kanso-restored-unsent-draft")
  (E/"fresh-restore-results.json").write_text(json.dumps(result,ensure_ascii=False,indent=2))
asyncio.run(main())
