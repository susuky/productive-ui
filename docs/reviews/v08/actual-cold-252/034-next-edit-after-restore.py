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
  result=json.loads((E/"fresh-restore-results.json").read_text())
  atlas=next(p for p in context.pages if p.url.startswith("http://127.0.0.1:25134"))
  await atlas.set_viewport_size({"width":1440,"height":900})
  await atlas.get_by_role("link",name="Workouts",exact=True).click()
  await atlas.get_by_text("Lower A — leave this plan unfinished",exact=True).click()
  await atlas.get_by_label("Workout notes",exact=True).click()
  note=atlas.locator("textarea:visible")
  av=await note.input_value()
  result["atlasNativeRestoreOfflineEdit"]="Review 252: continued offline." in av
  result["atlasNativeRestoreSecondEdit"]="Review 252: second unfinished workout can be continued." in av
  await note.fill(av+"\nReview 252: next edit after native restore.")
  await atlas.get_by_role("button",name="Save",exact=True).click()
  await atlas.reload()
  await atlas.get_by_label("Workout notes",exact=True).click()
  result["atlasNextEditRetained"]="Review 252: next edit after native restore." in await atlas.locator("textarea:visible").input_value()
  await shot(atlas,"066-atlas-next-edit-after-restore")
  await atlas.get_by_role("button",name="Close",exact=True).click()
  await atlas.get_by_label("Back to list",exact=True).click()
  await atlas.get_by_text("Cold205 — low-bar squat progression",exact=True).click()
  result["atlasUndoSetRetainedAfterRestore"]=await atlas.get_by_label("Set 1 Total weight kg",exact=True).input_value()=="100"
  await atlas.get_by_label("Workout notes",exact=True).click()
  result["atlasFirstNotesRetained"]="Review 252: existing workout notes remain editable." in await atlas.locator("textarea:visible").input_value()
  await atlas.get_by_role("button",name="Close",exact=True).click()
  kanso=next(p for p in context.pages if p.url.startswith("http://127.0.0.1:25135"))
  await kanso.set_viewport_size({"width":390,"height":844})
  await kanso.get_by_role("button",name="儲存",exact=True).click()
  await kanso.wait_for_timeout(900)
  await shot(kanso,"067-kanso-restored-draft-saved")
  print("KANSO AFTER CAPTURE SAVE",(await kanso.locator("body").inner_text())[-1700:])
  print("RESTORE RESULTS",result)
  (E/"fresh-restore-results.json").write_text(json.dumps(result,ensure_ascii=False,indent=2))
asyncio.run(main())
