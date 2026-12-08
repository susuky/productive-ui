from pathlib import Path
import asyncio,json,sys,re
from playwright.async_api import async_playwright
ROOT=Path('/home/nvidia/ping/productive-ui')
E=ROOT/'evidence/v08/actual-cold-252'
P=ROOT/'.artifacts/actual-cold-252'
async def shot(page,name):
 await page.screenshot(path=str(E/(name+'.png')),full_page=False)
 (E/(name+'.txt')).write_text(await page.locator('body').inner_text())
 print(name, (await page.locator('body').inner_text())[:13000])
async def main():
 async with async_playwright() as pw:
  browser=await pw.chromium.connect_over_cdp('http://127.0.0.1:25133')
  context=browser.contexts[0]
  context.set_default_timeout(8000)
  (ROOT/"docs/reviews/v08/actual-cold-252/FIRST-IMPRESSIONS.md").write_text("""# First impressions, frozen before extended journeys
Native screenshots personally inspected: 001–006, 009–010, 013–014.
Atlas: clear contrast, restrained navigation, prominent Continue workout and meaningful current/progress data. Desktop fits workout, log, trends and recent records. At 390 the active workout remains readable, but it occupies a large share of the first viewport, and today's log has both a header add action and a separate Log your day row. Need observe whether this space pays off during real entry.
Kanso: strong quiet writing surface, readable long-form content, compact toolbar, no generic dashboard clutter. Overview shows useful previews and search in one row; mobile retains accessible bottom navigation. Long captured draft titles are predictably truncated at 390. The supplied imported document opens at a meaningful existing draft, and import feedback reports 12 notes.
No score assigned yet.
""")
  atlas=next(p for p in context.pages if p.url.startswith("http://127.0.0.1:25130"))
  await atlas.set_viewport_size({"width":1440,"height":900})
  await atlas.get_by_role("button",name="Continue workout",exact=True).click()
  await shot(atlas,"016-atlas-active-workout")
  print("ATLAS FIELDS",await atlas.locator("input:visible,textarea:visible,button:visible,select:visible").evaluate_all("(els)=>els.map(e=>({tag:e.tagName,type:e.type,text:(e.innerText||'').slice(0,100),label:e.getAttribute('aria-label'),placeholder:e.placeholder,value:e.value}))"))
  kanso=next(p for p in context.pages if p.url.startswith("http://127.0.0.1:25131"))
  await kanso.set_viewport_size({"width":1440,"height":900})
  await kanso.locator("button:visible").filter(has_text=re.compile("^第一次訪談：")).click()
  await shot(kanso,"017-kanso-first-record")
  print("KANSO EDITABLE",await kanso.locator("input:visible,textarea:visible,[contenteditable]:visible,a:visible").evaluate_all("(els)=>els.map(e=>({tag:e.tagName,label:e.getAttribute('aria-label'),placeholder:e.placeholder,text:(e.innerText||'').slice(0,100),value:e.value,href:e.getAttribute('href')}))"))
asyncio.run(main())
