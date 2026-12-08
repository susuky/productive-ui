from pathlib import Path
import asyncio,json,re,datetime
from playwright.async_api import async_playwright,expect
R=Path('/home/nvidia/ping/productive-ui');W=R/'.artifacts/actual-refinement-257';E=R/'evidence/v08/actual-refinement-257'
async def shot(p,n):
 await p.screenshot(path=str(E/(n+'.png')),full_page=False)
 (E/(n+'.txt')).write_text(await p.locator('body').inner_text())
async def main():
 async with async_playwright() as pw:
  b=await pw.chromium.connect_over_cdp('http://127.0.0.1:25223');c=b.contexts[0];c.set_default_timeout(20000)
  p=next(p for p in c.pages if p.url.startswith('http://127.0.0.1:25222'))
  await p.set_viewport_size({'width':1440,'height':900});await p.reload()
  await p.get_by_role('link',name='Today',exact=True).click();await expect(p.get_by_text('Continue workout',exact=True)).to_be_visible()
  await p.wait_for_function("Array.from(document.images).every(x=>x.complete&&x.naturalWidth>0)")
  layouts=[]
  for width,height in [(1440,900),(390,844),(320,740)]:
   await p.set_viewport_size({'width':width,'height':height});await shot(p,'candidate-final-today-'+str(width))
   layouts.append({'width':width,'height':height,'timeline':await p.locator('.today-timeline').bounding_box(),'duplicateRowCount':await p.locator('.today-log-empty').count(),'overflow':await p.evaluate('document.documentElement.scrollWidth>innerWidth')})
  await p.set_viewport_size({'width':390,'height':844})
  await p.locator('.today-timeline').evaluate("e=>{window.__textScale257=[e,...e.querySelectorAll('*')].map(x=>[x,x.style.fontSize,parseFloat(getComputedStyle(x).fontSize)]);window.__textScale257.forEach(([x,s,n])=>x.style.fontSize=(n*2)+'px')}")
  await shot(p,'candidate-final-today-2x-390')
  await p.evaluate("()=>{window.__textScale257.forEach(([e,s])=>e.style.fontSize=s);delete window.__textScale257}")
  await p.set_viewport_size({'width':1440,'height':900});await p.get_by_role('link',name='Workouts',exact=True).click()
  await p.get_by_text('Lower A — leave this plan unfinished',exact=True).click()
  await p.get_by_label('Workout notes',exact=True).click();await expect(p.locator('textarea:visible')).to_be_enabled()
  before=await p.locator('textarea:visible').input_value();(E/'candidate-note-before.txt').write_text(before)
  await p.evaluate("navigator.serviceWorker.ready.then(()=>true)")
  saves=[]
  for phase in ['online','offline']:
   if phase=='offline': await c.set_offline(True)
   marker='Review 257: candidate '+phase+' save completed before immediate reload.'
   note=p.locator('textarea:visible');old=await note.input_value();await note.fill(old+'\n'+marker)
   await p.get_by_role('button',name='Save',exact=True).click()
   state=await p.evaluate("""()=>{const f=document.querySelector('.workout-form'),s=f?.querySelector('button[type=submit]');return {formPresent:!!f,ariaBusy:f?.getAttribute('aria-busy')??null,submitText:s?.innerText??null,submitDisabled:s?.disabled??null,textareaDisabled:f?.querySelector('textarea')?.disabled??null,backgroundSavedLocally:document.body.innerText.includes('Saved locally')}}""")
   await expect(p.locator('.workout-form')).to_have_count(0)
   await expect(p.locator('.session-save-state')).to_contain_text('Saved locally')
   await p.reload()
   await p.get_by_label('Workout notes',exact=True).click();await expect(p.locator('textarea:visible')).to_be_enabled()
   now=await p.locator('textarea:visible').input_value()
   entry={'phase':phase,'afterClick':state,'actualModalClosureAwaited':True,'reloadImmediatelyAfterAcknowledgement':True,'retained':marker in now,'allPriorTextRetained':now.startswith(old),'navigatorOnline':await p.evaluate('navigator.onLine')}
   saves.append(entry);print(json.dumps(entry),flush=True);assert entry['retained'] and entry['allPriorTextRetained']
   await shot(p,'candidate-'+phase+'-acknowledged-reload')
  await c.set_offline(False)
  note=p.locator('textarea:visible');draft=await note.input_value()+'\nReview 257: unfinished draft retained across the full cold restart.'
  await note.fill(draft)
  await expect(p.locator('.session-note-status')).to_have_text('Draft retained · not submitted')
  await shot(p,'candidate-unsent-before-cold')
  result={'observedAtUTC':datetime.datetime.now(datetime.timezone.utc).isoformat(),'layouts':layouts,'saves':saves,'draftBeforeCold':draft,'urlBeforeCold':p.url,'draftRetainedAcknowledgement':True}
  (E/'candidate-before-cold.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
  s=await b.new_browser_cdp_session();await s.send('Browser.close')
  result['browserCloseAcknowledged']=True;(E/'candidate-before-cold.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
  print('Candidate Browser.close acknowledged after retained unsent draft.',flush=True)
asyncio.run(main())
