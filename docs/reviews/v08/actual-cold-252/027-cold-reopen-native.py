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
  before=json.loads((E/"before-cold.json").read_text())
  atlas=await context.new_page()
  await atlas.set_viewport_size({"width":1440,"height":900})
  await atlas.goto(before["atlasUrl"])
  await atlas.wait_for_timeout(1200)
  await shot(atlas,"048-atlas-cold-reopened")
  await atlas.get_by_label("Workout notes",exact=True).click()
  av=await atlas.locator("textarea:visible").input_value()
  result={"atlasSecondNotesRetained":"Review 252: second unfinished workout can be continued." in av}
  await shot(atlas,"049-atlas-cold-second-notes")
  await atlas.get_by_role("button",name="Close",exact=True).click()
  kanso=await context.new_page()
  await kanso.set_viewport_size({"width":1440,"height":900})
  await kanso.goto(before["kansoUrl"])
  await kanso.wait_for_timeout(1400)
  await kanso.get_by_role("button",name="快速記錄",exact=True).click()
  kv=await kanso.get_by_label("快速記錄內容",exact=True).input_value()
  result["kansoUnsentDraftRetained"]=kv==before["kansoDraft"]
  result["kansoDraftAttachmentRetained"]="original-unsaved-draft-attachment.txt" in await kanso.locator("dialog[open]").inner_text()
  await shot(kanso,"050-kanso-cold-unsent-draft")
  await kanso.set_viewport_size({"width":390,"height":844})
  await shot(kanso,"051-kanso-cold-unsent-draft-390")
  print("COLD RESULT",result)
  (E/"cold-results.json").write_text(json.dumps(result,indent=2))
asyncio.run(main())
