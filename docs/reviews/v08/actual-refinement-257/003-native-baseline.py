from pathlib import Path
import asyncio,json,re,shutil,datetime
from playwright.async_api import async_playwright,expect
R=Path('/home/nvidia/ping/productive-ui');W=R/'.artifacts/actual-refinement-257';E=R/'evidence/v08/actual-refinement-257'
async def shot(p,name):
 await p.screenshot(path=str(E/(name+'.png')),full_page=False)
 (E/(name+'.txt')).write_text(await p.locator('body').inner_text())
async def main():
 shutil.copyfile(R/'evidence/v08/actual-cold-252/native/atlas-after-review.atlas',E/'native/input-atlas-after-review-252.atlas')
 async with async_playwright() as pw:
  browser=await pw.chromium.connect_over_cdp('http://127.0.0.1:25221')
  context=browser.contexts[0];context.set_default_timeout(15000)
  p=context.pages[0];await p.set_viewport_size({'width':1440,'height':900});await p.goto('http://127.0.0.1:25220')
  await p.locator('input[name=name]').fill('Builder baseline 257')
  auth=json.loads((W/'baseline-state/access-private.json').read_text())
  await p.locator('input[name=secret]').fill(auth['accessCode'])
  await p.get_by_role('button',name='登入',exact=True).click()
  await p.get_by_role('link',name='資料與設定',exact=True).click()
  await p.get_by_text('從完整備份還原',exact=True).click()
  await p.locator('details').filter(has_text='從完整備份還原').locator('input[type=file]').set_input_files(str(E/'native/input-atlas-after-review-252.atlas'))
  await p.get_by_role('button',name='確認還原或接續',exact=True).click()
  await p.get_by_role('link',name='Today',exact=True).click()
  await expect(p.get_by_text('Continue workout',exact=True)).to_be_visible()
  layout=[]
  for width,height in [(1440,900),(390,844),(320,740)]:
   await p.set_viewport_size({'width':width,'height':height})
   await shot(p,'baseline-today-'+str(width))
   layout.append({'width':width,'height':height,'logRow':await p.locator('.today-log-empty').bounding_box(),'todayLog':await p.locator('.today-log').bounding_box() if await p.locator('.today-log').count() else None,'horizontalOverflow':await p.evaluate('document.documentElement.scrollWidth>innerWidth')})
  await p.set_viewport_size({'width':1440,'height':900})
  await p.get_by_role('link',name='Workouts',exact=True).click()
  await p.get_by_text('Lower A — leave this plan unfinished',exact=True).click()
  await p.get_by_label('Workout notes',exact=True).click()
  note=p.locator('textarea:visible')
  before=await note.input_value();(E/'baseline-note-before.txt').write_text(before)
  marker='Review 257: immediate reload after acknowledged save.'
  await note.fill(before+'\n'+marker)
  await p.get_by_role('button',name='Save',exact=True).click()
  status=await p.locator('body').inner_text()
  await p.reload()
  await p.get_by_label('Workout notes',exact=True).click()
  await expect(p.locator('textarea:visible')).to_have_value(re.compile('Review 252: continued offline.'))
  after=await p.locator('textarea:visible').input_value()
  await shot(p,'baseline-immediate-reload-lost-note')
  result={'observedAtUTC':datetime.datetime.now(datetime.timezone.utc).isoformat(),'sourceIndependent':True,'marker':marker,'savedLocallyVisibleBeforeImmediateReload':'Saved locally' in status,'retainedAfterImmediateReload':marker in after,'originalNotesRetained':after.startswith(before),'visibleStatusAfterSave':status[:900],'layout':layout,'url':p.url}
  (E/'baseline-results.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
  print(json.dumps({k:v for k,v in result.items() if k not in ['visibleStatusAfterSave']},ensure_ascii=False))
asyncio.run(main())
