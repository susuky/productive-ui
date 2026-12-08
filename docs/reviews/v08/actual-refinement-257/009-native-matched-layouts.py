from pathlib import Path
import asyncio,json
from playwright.async_api import async_playwright,expect
R=Path('/home/nvidia/ping/productive-ui');W=R/'.artifacts/actual-refinement-257';E=R/'evidence/v08/actual-refinement-257'
async def shot(p,n):
 await p.screenshot(path=str(E/(n+'.png')),full_page=False)
 (E/(n+'.txt')).write_text(await p.locator('body').inner_text())
async def scale(p,selector):
 await p.locator(selector).evaluate("""e=>{window.__textScale257=[e,...e.querySelectorAll('*')].map(x=>[x,x.style.fontSize,parseFloat(getComputedStyle(x).fontSize)]);window.__textScale257.forEach(([x,s,n])=>x.style.fontSize=(n*2)+'px')}""")
async def unscale(p):
 await p.evaluate("()=>{(window.__textScale257||[]).forEach(([e,s])=>e.style.fontSize=s);delete window.__textScale257}")
async def main():
 async with async_playwright() as pw:
  after=await pw.chromium.connect_over_cdp('http://127.0.0.1:25223');ac=after.contexts[0];ac.set_default_timeout(15000)
  p=ac.pages[0];await p.set_viewport_size({'width':1440,'height':900});await p.goto('http://127.0.0.1:25222')
  await p.locator('input[name=name]').fill('Builder baseline 257')
  auth=json.loads((W/'candidate-state/access-private.json').read_text());await p.locator('input[name=secret]').fill(auth['accessCode'])
  await p.get_by_role('button',name='登入',exact=True).click()
  await p.get_by_role('link',name='資料與設定',exact=True).click()
  await p.get_by_text('從完整備份還原',exact=True).click()
  await p.locator('details').filter(has_text='從完整備份還原').locator('input[type=file]').set_input_files(str(E/'native/input-atlas-after-review-252.atlas'))
  await p.get_by_role('button',name='確認還原或接續',exact=True).click()
  await p.get_by_role('link',name='Today',exact=True).click()
  await expect(p.get_by_text('Continue workout',exact=True)).to_be_visible()
  baseline=await pw.chromium.connect_over_cdp('http://127.0.0.1:25221')
  result={}
  for side,browser,port in [('baseline',baseline,25220),('candidate',after,25222)]:
   c=browser.contexts[0];c.set_default_timeout(15000);p=next(p for p in c.pages if p.url.startswith('http://127.0.0.1:'+str(port)))
   await p.set_viewport_size({'width':1440,'height':900})
   if await p.locator('.workout-form').count(): await p.get_by_role('button',name='Close',exact=True).click()
   await p.get_by_role('link',name='Today',exact=True).click();await expect(p.get_by_text('Continue workout',exact=True)).to_be_visible()
   layouts=[]
   for width,height in [(1440,900),(390,844),(320,740)]:
    await p.set_viewport_size({'width':width,'height':height})
    await shot(p,side+'-matched-today-'+str(width))
    layouts.append({'width':width,'height':height,'timeline':await p.locator('.today-timeline').bounding_box(),'header':await p.locator('.today-timeline>header').bounding_box(),'duplicateRowCount':await p.locator('.today-log-empty').count(),'exerciseProgressHeading':await p.get_by_role('heading',name='Exercise progress',exact=True).bounding_box(),'horizontalOverflow':await p.evaluate('document.documentElement.scrollWidth>innerWidth')})
   await p.set_viewport_size({'width':390,'height':844});await scale(p,'.today-timeline');await shot(p,side+'-today-2x-390')
   textOverflow=await p.evaluate('document.documentElement.scrollWidth>innerWidth');await unscale(p)
   await p.get_by_role('button',name='Add entry',exact=True).click()
   await expect(p.locator('.today-quick')).to_be_visible()
   actions=await p.locator('.today-quick').inner_text()
   await shot(p,side+'-add-entry-390')
   await p.get_by_role('button',name='Check-in',exact=True).click()
   await expect(p.locator('.body-journal-form')).to_be_visible()
   cancels=p.get_by_role('button',name='Cancel',exact=True)
   cancelControl=await cancels.count()
   if cancelControl: await cancels.click()
   else: await p.get_by_role('button',name='Close',exact=True).click()
   await p.set_viewport_size({'width':1440,'height':900});await p.get_by_role('link',name='Workouts',exact=True).click()
   await p.get_by_text('Lower A — leave this plan unfinished',exact=True).click()
   await p.get_by_label('Workout notes',exact=True).click();note=p.locator('textarea:visible');await expect(note).to_be_enabled()
   old=await note.input_value();await p.set_viewport_size({'width':390,'height':844})
   await scale(p,'.workout-form');await note.press('Control+Home');await shot(p,side+'-notes-2x-390')
   await note.press('Control+End');await p.keyboard.insert_text('\nReview 257: Undo this editor check.');await note.press('Control+z');await expect(note).to_have_value(old)
   await unscale(p)
   await p.get_by_role('button',name='Close',exact=True).click()
   await p.get_by_label('Workout notes',exact=True).click();await expect(p.locator('textarea:visible')).to_be_enabled()
   undoAfterReopen=await p.locator('textarea:visible').input_value()==old
   await p.get_by_role('button',name='Close',exact=True).click()
   result[side]={'layouts':layouts,'today2xHorizontalOverflow':textOverflow,'addEntryActions':actions,'checkInCancelControlCount':cancelControl,'noteUndoRetainedOnReopen':undoAfterReopen}
  (E/'matched-layout-and-controls.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
  print(json.dumps(result,ensure_ascii=False))
asyncio.run(main())
