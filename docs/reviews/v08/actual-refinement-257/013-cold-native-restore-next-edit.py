from pathlib import Path
import asyncio,json
from playwright.async_api import async_playwright,expect
R=Path('/home/nvidia/ping/productive-ui');W=R/'.artifacts/actual-refinement-257';E=R/'evidence/v08/actual-refinement-257'
async def shot(p,n):
 await p.screenshot(path=str(E/(n+'.png')),full_page=False);(E/(n+'.txt')).write_text(await p.locator('body').inner_text())
async def open_notes(p):
 await p.get_by_label('Workout notes',exact=True).click();await expect(p.locator('textarea:visible')).to_be_enabled();return p.locator('textarea:visible')
async def commit_reload(p):
 await p.get_by_role('button',name='Save',exact=True).click()
 await expect(p.locator('.workout-form')).to_have_count(0)
 await expect(p.locator('.session-save-state')).to_contain_text('Saved locally')
 await p.reload();return await open_notes(p)
async def main():
 prior=json.loads((E/'candidate-before-cold.json').read_text());result={}
 def record(): (E/'cold-and-native-restore-results.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
 async with async_playwright() as pw:
  b=await pw.chromium.connect_over_cdp('http://127.0.0.1:25223');c=b.contexts[0];c.set_default_timeout(20000);p=c.pages[0]
  await p.set_viewport_size({'width':1440,'height':900});await p.goto(prior['urlBeforeCold'])
  note=await open_notes(p);actual=await note.input_value()
  result['fullBrowserAndServerColdDraftRetained']=actual==prior['draftBeforeCold']
  result['unsentStateRetained']='Draft retained' in await p.locator('.session-note-status').inner_text()
  result['onlineAndOfflineSavedEditsRetained']='candidate online save' in actual and 'candidate offline save' in actual
  record();assert all(result.values());await shot(p,'candidate-cold-unsent-reopened')
  note=await commit_reload(p);after=await note.input_value()
  result['coldDraftSubmittedAndImmediateReloadRetained']=after==prior['draftBeforeCold'];record();assert result['coldDraftSubmittedAndImmediateReloadRetained']
  marker='Review 257: next edit after complete cold reopen.'
  await note.fill(after+'\n'+marker);note=await commit_reload(p);expected=await note.input_value()
  result['coldNextEditRetained']=marker in expected;record();assert result['coldNextEditRetained'];await shot(p,'candidate-cold-next-edit')
  (E/'candidate-note-before-export.txt').write_text(expected)
  await p.get_by_role('button',name='Close',exact=True).click();await p.get_by_role('link',name='Data and settings',exact=True).click()
  async with p.expect_download(timeout=30000) as down: await p.get_by_role('button',name='Create backup',exact=True).click()
  await (await down.value).save_as(str(E/'native/candidate-after-cold.atlas'));await shot(p,'candidate-native-export')
  rb=await pw.chromium.connect_over_cdp('http://127.0.0.1:25225');rc=rb.contexts[0];rc.set_default_timeout(20000);rp=rc.pages[0]
  await rp.set_viewport_size({'width':1440,'height':900});await rp.goto('http://127.0.0.1:25224')
  await rp.locator('input[name=name]').fill('Builder restore 257');auth=json.loads((W/'restore-state/access-private.json').read_text());await rp.locator('input[name=secret]').fill(auth['accessCode'])
  await rp.get_by_role('button',name='登入',exact=True).click();await rp.get_by_role('link',name='資料與設定',exact=True).click();await rp.get_by_text('從完整備份還原',exact=True).click()
  await rp.locator('details').filter(has_text='從完整備份還原').locator('input[type=file]').set_input_files(str(E/'native/candidate-after-cold.atlas'))
  await rp.get_by_role('button',name='確認還原或接續',exact=True).click()
  await rp.get_by_role('link',name='Workouts',exact=True).click();await rp.get_by_text('Lower A — leave this plan unfinished',exact=True).click()
  note=await open_notes(rp);restored=await note.input_value()
  result['freshNativeRestoreFullEditedNoteRetained']=restored==expected;record();assert result['freshNativeRestoreFullEditedNoteRetained'];await shot(rp,'restored-full-note')
  marker='Review 257: next edit after native restore.'
  await note.fill(restored+'\n'+marker);note=await commit_reload(rp)
  result['freshRestoreNextEditRetained']=marker in await note.input_value();record();assert result['freshRestoreNextEditRetained'];await shot(rp,'restored-next-edit')
  await rp.get_by_role('button',name='Close',exact=True).click();await rp.get_by_label('Back to list',exact=True).click();await rp.get_by_text('Cold205 — low-bar squat progression',exact=True).click()
  print(json.dumps(result,ensure_ascii=False),flush=True)
asyncio.run(main())
