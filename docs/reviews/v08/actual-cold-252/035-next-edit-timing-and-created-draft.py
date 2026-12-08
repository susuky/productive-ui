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
  await atlas.get_by_label("Back to list",exact=True).click()
  await atlas.get_by_text("Lower A — leave this plan unfinished",exact=True).click()
  await atlas.get_by_label("Workout notes",exact=True).click()
  note=atlas.locator("textarea:visible")
  av=await note.input_value()
  print("SECOND NOTE AFTER SETTLING",av[-550:])
  result["atlasNextEditAfterSettling"]="Review 252: next edit after native restore." in av
  if not result["atlasNextEditAfterSettling"]:
   await note.fill(av+"\nReview 252: next edit after native restore.")
   await atlas.get_by_role("button",name="Save",exact=True).click()
   await atlas.wait_for_timeout(900)
   print("AFTER WAITING SAVE",(await atlas.locator("body").inner_text())[:400])
   await shot(atlas,"068-atlas-next-edit-settled")
   await atlas.reload()
   await atlas.wait_for_timeout(900)
   await atlas.get_by_label("Workout notes",exact=True).click()
   result["atlasNextEditWithSaveSettled"]="Review 252: next edit after native restore." in await atlas.locator("textarea:visible").input_value()
   await shot(atlas,"069-atlas-next-edit-reloaded-settled")
  await atlas.get_by_role("button",name="Close",exact=True).click()
  kanso=next(p for p in context.pages if p.url.startswith("http://127.0.0.1:25135"))
  await kanso.set_viewport_size({"width":390,"height":844})
  print("CAPTURE TITLE",await kanso.get_by_label("筆記標題",exact=True).input_value())
  edit=kanso.get_by_label("筆記內容",exact=True)
  await edit.click()
  await edit.press("Control+End")
  await edit.press("Enter")
  await kanso.keyboard.insert_text("審閱 252：還原後已儲存這份原始草稿，並繼續編輯。")
  await kanso.wait_for_timeout(1200)
  await kanso.reload()
  await kanso.wait_for_timeout(600)
  result["kansoCreatedDraftNextEdit"]="審閱 252：還原後已儲存這份原始草稿，並繼續編輯。" in await kanso.get_by_label("筆記內容",exact=True).inner_text()
  result["kansoCreatedDraftAttachment"]="original-unsaved-draft-attachment.txt" in await kanso.locator("body").inner_text()
  await shot(kanso,"070-kanso-new-record-next-edit")
  (E/"fresh-restore-results.json").write_text(json.dumps(result,ensure_ascii=False,indent=2))
  print("NEXT EDIT RESULTS",result)
asyncio.run(main())
