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
  await atlas.get_by_label("Workout notes",exact=True).click()
  note=atlas.locator("textarea:visible")
  av=await note.input_value()
  await note.fill(av+"\nReview 252: save acknowledgement timing.")
  await atlas.get_by_role("button",name="Save",exact=True).click()
  status=(await atlas.locator("body").inner_text())[:500]
  result["atlasImmediateSaveStatus"]=status
  await atlas.reload()
  await atlas.wait_for_timeout(900)
  await atlas.get_by_label("Workout notes",exact=True).click()
  current=await atlas.locator("textarea:visible").input_value()
  result["atlasImmediateSaveSecondAttemptRetained"]="Review 252: save acknowledgement timing." in current
  (E/"atlas-rapid-save-observation.json").write_text(json.dumps({"statusAfterClick":status,"retainedAfterReload":result["atlasImmediateSaveSecondAttemptRetained"],"firstImmediateAttemptRetained":False,"settledSaveRetained":True},indent=2))
  await atlas.get_by_role("button",name="Close",exact=True).click()
  kanso=next(p for p in context.pages if p.url.startswith("http://127.0.0.1:25135"))
  await kanso.set_viewport_size({"width":1440,"height":900})
  await kanso.get_by_role("button",name="kanso 筆記總覽",exact=True).click()
  await kanso.get_by_label("搜尋全部知識",exact=True).fill("unfindable-252")
  await kanso.wait_for_timeout(250)
  await shot(kanso,"071-kanso-empty-search")
  print("EMPTY SEARCH",(await kanso.locator("body").inner_text())[-500:])
  await kanso.get_by_label("清除探索搜尋",exact=True).click()
  await kanso.get_by_label("搜尋全部知識",exact=True).fill("第一次訪談")
  await kanso.wait_for_timeout(250)
  await kanso.locator("button:visible").filter(has_text=re.compile("^第一次訪談：")).click()
  kv=await kanso.get_by_label("筆記內容",exact=True).inner_text()
  result["kansoFirstOriginalFullTextRetained"]=kv.startswith((E/"kanso-first-record-before.txt").read_text())
  result["kansoFirstEditRetained"]="審閱 252：原有訪談內容可繼續編輯。" in kv
  await kanso.get_by_role("button",name="kanso 筆記總覽",exact=True).click()
  await kanso.get_by_label("搜尋全部知識",exact=True).fill("如何留下")
  await kanso.wait_for_timeout(250)
  await kanso.locator("button:visible").filter(has_text=re.compile("^如何留下可用的工作筆記")).click()
  edit=kanso.get_by_label("筆記內容",exact=True)
  kv=await edit.inner_text()
  result["kansoSecondOriginalFullTextRetained"]=kv.startswith((E/"kanso-second-record-before.txt").read_text())
  result["kansoOfflineEditRestored"]="審閱 252：離線接續並等待同步。" in kv
  await edit.click()
  await edit.press("Control+End")
  await edit.press("Enter")
  await kanso.keyboard.insert_text("審閱 252：全新還原工作區的下一次編輯。")
  await kanso.wait_for_timeout(1000)
  await kanso.reload()
  await kanso.wait_for_timeout(600)
  result["kansoExistingNoteNextEditRetained"]="審閱 252：全新還原工作區的下一次編輯。" in await kanso.get_by_label("筆記內容",exact=True).inner_text()
  await shot(kanso,"072-kanso-restored-existing-next-edit")
  (E/"fresh-restore-results.json").write_text(json.dumps(result,ensure_ascii=False,indent=2))
  print("FINAL NATIVE RESTORE OBSERVATIONS",result)
asyncio.run(main())
