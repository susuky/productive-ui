from pathlib import Path
import asyncio,json
from playwright.async_api import async_playwright,expect
R=Path('/home/nvidia/ping/productive-ui');E=R/'evidence/v08/actual-refinement-257'
async def main():
 async with async_playwright() as pw:
  b=await pw.chromium.connect_over_cdp('http://127.0.0.1:25221');c=b.contexts[0];c.set_default_timeout(15000)
  p=next(p for p in c.pages if p.url.startswith('http://127.0.0.1:25220'));results=[]
  for n,mode in enumerate(['rapid-click','rapid-click','acknowledged','acknowledged'],1):
   if not await p.locator('textarea:visible').count(): await p.get_by_label('Workout notes',exact=True).click()
   note=p.locator('textarea:visible');await expect(note).to_be_enabled();before=await note.input_value()
   marker='Review 257: '+mode+' readiness attempt '+str(n)+'.'
   await note.fill(before+'\n'+marker)
   await p.get_by_role('button',name='Save',exact=True).click()
   if mode=='acknowledged':
    await expect(p.locator('.workout-form')).to_have_count(0)
    await expect(p.locator('.session-save-state')).to_contain_text('Saved locally')
   await p.reload()
   await p.get_by_label('Workout notes',exact=True).click()
   early=await p.locator('textarea:visible').evaluate('(e)=>({value:e.value,disabled:e.disabled})')
   await expect(p.locator('textarea:visible')).to_be_enabled()
   ready=await p.locator('textarea:visible').input_value()
   result={'mode':mode,'attempt':n,'marker':marker,'earlyFieldDisabled':early['disabled'],'earlyValueRetained':marker in early['value'],'readyFieldRetained':marker in ready,'allPriorOriginalTextRetained':ready.startswith(before)}
   results.append(result);print(json.dumps(result),flush=True)
  (E/'baseline-save-boundary-results.json').write_text(json.dumps(results,indent=2))
  await p.screenshot(path=str(E/'baseline-save-boundary-final.png'),full_page=False)
  (E/'baseline-save-boundary-final.txt').write_text(await p.locator('body').inner_text())
asyncio.run(main())
