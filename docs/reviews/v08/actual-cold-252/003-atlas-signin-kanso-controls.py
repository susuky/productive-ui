from pathlib import Path
import asyncio,json,sys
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
  atlas=next(p for p in context.pages if p.url.startswith("http://127.0.0.1:25130"))
  await atlas.locator("input[name=name]").fill("Cold review 252")
  auth=json.loads((P/"atlas-state/access-private.json").read_text())
  await atlas.locator("input[name=secret]").fill(auth["accessCode"])
  await atlas.get_by_role("button",name="登入",exact=True).click()
  await atlas.wait_for_timeout(1500)
  await shot(atlas,"007-atlas-signed-in")
  kanso=next(p for p in context.pages if p.url.startswith("http://127.0.0.1:25131"))
  await kanso.set_viewport_size({"width":1440,"height":900})
  print("KANSO CONTROLS",await kanso.locator("button,input,textarea,[contenteditable]").evaluate_all("(els)=>els.map(e=>({tag:e.tagName,type:e.type,id:e.id,text:(e.innerText||'').slice(0,80),label:e.getAttribute('aria-label'),title:e.title,placeholder:e.placeholder,editable:e.getAttribute('contenteditable')}))"))
asyncio.run(main())
