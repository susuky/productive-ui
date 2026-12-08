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
  kanso=next(p for p in context.pages if p.url.startswith("http://127.0.0.1:25135"))
  await kanso.set_viewport_size({"width":1440,"height":900})
  result["kansoSettledSecondOriginalFullTextRetained"]=(await kanso.get_by_label("筆記內容",exact=True).inner_text()).startswith((E/"kanso-second-record-before.txt").read_text())
  result["kansoSettledOfflineEditRestored"]="審閱 252：離線接續並等待同步。" in await kanso.get_by_label("筆記內容",exact=True).inner_text()
  result["kansoSettledNextEditRetained"]="審閱 252：全新還原工作區的下一次編輯。" in await kanso.get_by_label("筆記內容",exact=True).inner_text()
  await kanso.get_by_role("button",name="kanso 筆記總覽",exact=True).click()
  await kanso.get_by_label("搜尋全部知識",exact=True).fill("第一次訪談")
  await kanso.wait_for_timeout(300)
  await kanso.locator("button:visible").filter(has_text=re.compile("^第一次訪談：")).click()
  await kanso.wait_for_function("()=>document.querySelector('[aria-label=\"筆記內容\"]')?.innerText.includes('審閱 252：原有訪談內容可繼續編輯。')")
  kv=await kanso.get_by_label("筆記內容",exact=True).inner_text()
  result["kansoSettledFirstOriginalFullTextRetained"]=kv.startswith((E/"kanso-first-record-before.txt").read_text())
  result["kansoSettledFirstEditRetained"]="審閱 252：原有訪談內容可繼續編輯。" in kv
  await shot(kanso,"074-kanso-first-text-restored-settled")
  (E/"fresh-restore-results.json").write_text(json.dumps(result,ensure_ascii=False,indent=2))
  print("SETTLED KANSO", {k:v for k,v in result.items() if "Settled" in k})
  atlas=next(p for p in context.pages if p.url.startswith("http://127.0.0.1:25134"))
  await atlas.set_viewport_size({"width":1440,"height":900})
  await atlas.get_by_label("Back to list",exact=True).click()
  await atlas.get_by_text("Upper B — the stable bench setup",exact=True).click()
  print("BENCH SUMMARIES",await atlas.locator("summary:visible").evaluate_all("(els)=>els.map(e=>({text:e.innerText,label:e.getAttribute('aria-label'),title:e.title,parent:e.parentElement.className}))"))
  print("BENCH ANCESTOR",await atlas.get_by_label("Analyze Bench Press",exact=True).evaluate("(e)=>Array.from((function*(x){for(let i=0;x&&i<5;i++,x=x.parentElement)yield x})(e)).map(x=>({tag:x.tagName,cls:x.className,role:x.getAttribute('role')}))"))
asyncio.run(main())
