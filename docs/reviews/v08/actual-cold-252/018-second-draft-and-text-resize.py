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
  await atlas.set_viewport_size({"width":390,"height":844})
  await atlas.get_by_text("Lower A — leave this plan unfinished",exact=True).click()
  await shot(atlas,"033-atlas-second-draft-390")
  print("SECOND WORKOUT",(await atlas.locator("body").inner_text())[-2500:])
  await atlas.set_viewport_size({"width":320,"height":740})
  await shot(atlas,"034-atlas-second-draft-320")
  await atlas.get_by_label("Workout notes",exact=True).click()
  note=atlas.locator("textarea:visible")
  prior=await note.input_value()
  (E/"atlas-second-notes-before.txt").write_text(prior)
  await note.fill(prior+"\nReview 252: second unfinished workout can be continued.")
  await atlas.get_by_role("button",name="Save",exact=True).click()
  await shot(atlas,"035-atlas-second-draft-saved-320")
  kanso=next(p for p in context.pages if p.url.startswith("http://127.0.0.1:25131"))
  await kanso.set_viewport_size({"width":390,"height":844})
  await kanso.locator("dialog[open]").evaluate("(root)=>{window.__cold252Fonts=[root,...root.querySelectorAll('*')].map(e=>({e,size:getComputedStyle(e).fontSize,old:e.style.getPropertyValue('font-size'),priority:e.style.getPropertyPriority('font-size')}));for(const x of window.__cold252Fonts)x.e.style.setProperty('font-size',(parseFloat(x.size)*2)+'px','important')}")
  await shot(kanso,"036-kanso-draft-2x-text")
  edit=kanso.get_by_label("快速記錄內容",exact=True)
  before=await edit.input_value()
  await edit.press("Control+End")
  await kanso.keyboard.insert_text("可復原")
  await edit.press("Control+Z")
  print("2X EDIT UNDO",await edit.input_value()==before)
  await kanso.evaluate("()=>{for(const x of window.__cold252Fonts){if(x.old)x.e.style.setProperty('font-size',x.old,x.priority);else x.e.style.removeProperty('font-size')}delete window.__cold252Fonts}")
  await kanso.get_by_role("button",name="關閉",exact=True).click()
  await kanso.set_viewport_size({"width":1440,"height":900})
  await kanso.get_by_role("button",name="kanso 筆記總覽",exact=True).click()
  await kanso.get_by_label("搜尋全部知識",exact=True).fill("春季修繕課程")
  await kanso.wait_for_timeout(300)
  await kanso.locator("button:visible").filter(has_text=re.compile("^春季修繕課程｜六月工作方案")).click()
  await shot(kanso,"037-kanso-originals-note")
  print("ORIGINAL LINKS",await kanso.locator("a:visible,img:visible").evaluate_all("(els)=>els.map(e=>({tag:e.tagName,text:e.innerText,alt:e.alt,href:e.getAttribute('href'),src:e.getAttribute('src')}))"))
asyncio.run(main())
