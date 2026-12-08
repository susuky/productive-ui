from pathlib import Path
import asyncio,json,re
from playwright.async_api import async_playwright,expect
R=Path('/home/nvidia/ping/productive-ui');E=R/'evidence/v08/actual-refinement-257'
async def main():
 async with async_playwright() as pw:
  b=await pw.chromium.connect_over_cdp('http://127.0.0.1:25221');c=b.contexts[0];c.set_default_timeout(15000)
  p=next(p for p in c.pages if p.url.startswith('http://127.0.0.1:25220'))
  result=[]
  for n in range(1,5):
   if not await p.locator('textarea:visible').count(): await p.get_by_label('Workout notes',exact=True).click()
   note=p.locator('textarea:visible');await expect(note).to_be_enabled()
   before=await note.input_value()
   marker='Review 257: baseline immediate reload attempt '+str(n)+'.'
   await note.fill(before+'\n'+marker)
   await p.get_by_role('button',name='Save',exact=True).click()
   state=await p.evaluate("""() => ({body:document.body.innerText, modal:!!document.querySelector('.workout-form'), busy:document.querySelector('.workout-form')?.getAttribute('aria-busy'), textareaDisabled:document.querySelector('.workout-form textarea')?.disabled})""")
   await p.reload()
   await p.get_by_label('Workout notes',exact=True).click()
   note=p.locator('textarea:visible');await expect(note).to_be_enabled()
   after=await note.input_value()
   entry={'attempt':n,'marker':marker,'retained':marker in after,'modalPresentAfterSaveClick':state['modal'],'formBusyAfterSaveClick':state.get('busy'),'textareaDisabledAfterSaveClick':state.get('textareaDisabled'),'bodyHasSavedLocally':'Saved locally' in state['body'],'visibleModalTail':state['body'][-700:]}
   result.append(entry);print(json.dumps(entry,ensure_ascii=False),flush=True)
   await p.screenshot(path=str(E/('baseline-attempt-'+str(n)+'-after-reload.png')),full_page=False)
   (E/('baseline-attempt-'+str(n)+'-after-reload.txt')).write_text(await p.locator('body').inner_text())
  (E/'baseline-repeat-results.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
asyncio.run(main())
