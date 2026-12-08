from pathlib import Path
import asyncio,json,re,struct
from playwright.async_api import async_playwright,expect
R=Path('/home/nvidia/ping/productive-ui');E=R/'evidence/v08/actual-refinement-257'
def records(p):
 b=p.read_bytes();o=len(b'TRAINING-ATLAS-BACKUP\n');l=int.from_bytes(b[o:o+4],'little');h=json.loads(b[o+4:o+4+l]);s=o+4+l+36
 return [x['value'] for x in map(json.loads,b[s:s+h['entries'][0]['byteLength']].decode().splitlines()) if x.get('type')=='record']
async def shot(p,n):
 await p.screenshot(path=str(E/(n+'.png')),full_page=False);(E/(n+'.txt')).write_text(await p.locator('body').inner_text())
async def original(p,name):
 await p.get_by_role('button',name='Preview attachment '+name,exact=True).click()
 await p.wait_for_function("Array.from(document.images).some(x=>x.complete&&x.naturalWidth===1200&&x.naturalHeight===800)")
 await shot(p,'restored-original-'+name.removesuffix('.png'))
 async with p.expect_download() as down: await p.get_by_label('Download original '+name,exact=True).click()
 file=E/'native'/name;await(await down.value).save_as(str(file));size=file.stat().st_size;dims=struct.unpack('>II',file.read_bytes()[16:24])
 await p.get_by_role('button',name='Close',exact=True).last.click();await p.get_by_role('button',name='Close',exact=True).click()
 return {'name':name,'bytes':size,'dimensions':list(dims)}
async def main():
 inputRows=records(E/'native/input-atlas-after-review-252.atlas');source=next(x for x in inputRows if x['kind']=='sessions' and x['data'].get('name')=='Cold205 — low-bar squat progression')
 result={}
 def record(): (E/'restored-originals-and-recovery.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
 async with async_playwright() as pw:
  b=await pw.chromium.connect_over_cdp('http://127.0.0.1:25225');c=b.contexts[0];c.set_default_timeout(20000);p=next(p for p in c.pages if p.url.startswith('http://127.0.0.1:25224'));await p.set_viewport_size({'width':1440,'height':900})
  await p.get_by_label('Workout notes',exact=True).click();note=p.locator('textarea:visible');await expect(note).to_be_enabled();before=await note.input_value()
  result['secondOriginalFullNoteRetained']=before==source['data'].get('note','');record();assert result['secondOriginalFullNoteRetained']
  marker='Review 257: second original note next edit after restore.'
  await note.fill(before+'\n'+marker);await p.get_by_role('button',name='Save',exact=True).click();await expect(p.locator('.workout-form')).to_have_count(0);await p.reload()
  await p.get_by_label('Workout notes',exact=True).click();note=p.locator('textarea:visible');await expect(note).to_be_enabled();saved=await note.input_value()
  result['secondRecordNextEditRetained']=saved==before+'\n'+marker;record();assert result['secondRecordNextEditRetained']
  await note.press('Control+End');await p.keyboard.insert_text('\nReview 257: adjacent Undo check.');await note.press('Control+z');await expect(note).to_have_value(saved)
  await p.get_by_role('button',name='Close',exact=True).click();await p.get_by_label('Workout notes',exact=True).click();note=p.locator('textarea:visible');await expect(note).to_be_enabled()
  result['adjacentNoteUndoAndCloseRetained']=await note.input_value()==saved;record();assert result['adjacentNoteUndoAndCloseRetained'];await p.get_by_role('button',name='Close',exact=True).click()
  await expect(p.get_by_label('Set 1 Total weight kg',exact=True)).to_have_value('100')
  await p.get_by_label('Edit set 1',exact=True).click();await p.get_by_text('Delete set',exact=True).click()
  await p.get_by_role('button',name='Cancel',exact=True).click()
  result['deleteCancelPreservedOriginal100kg']=await p.get_by_label('Set 1 Total weight kg',exact=True).input_value()=='100';record();assert result['deleteCancelPreservedOriginal100kg']
  if not await p.get_by_text('Delete set',exact=True).is_visible(): await p.get_by_label('Edit set 1',exact=True).click()
  await p.get_by_text('Delete set',exact=True).click();await p.get_by_role('button',name='Delete',exact=True).click()
  await p.get_by_role('button',name='Undo delete',exact=True).click();await expect(p.get_by_label('Set 1 Total weight kg',exact=True)).to_have_value('100')
  result['deleteUndoRestoredOriginal100kg']=True;record();await shot(p,'restored-delete-cancel-and-undo')
  if not await p.get_by_role('button',name='Workout images and videos',exact=True).is_visible(): await p.get_by_role('button',name='More actions',exact=True).click()
  await p.get_by_role('button',name='Workout images and videos',exact=True).click()
  result['originals']=[await original(p,'squat-setup-205.png')];record()
  await p.get_by_label('Back to list',exact=True).click();await p.get_by_text('Upper B — the stable bench setup',exact=True).click()
  menu=p.get_by_label('More actions for Bench Press',exact=True);await menu.click();await menu.locator('..').get_by_role('button',name=re.compile('images|attachments',re.I)).click()
  result['originals'].append(await original(p,'bench-setup-avery.png'));record()
  await p.get_by_label('Back to list',exact=True).click();await p.get_by_text('Mixed C — travel gym, different plates',exact=True).click()
  block=p.locator('section.block-panel').filter(has=p.get_by_label('Analyze Farmers Walk',exact=True));await block.get_by_label('Edit set 1',exact=True).click();await block.get_by_label('Images and videos for set 1',exact=True).click()
  result['originals'].append(await original(p,'hotel-carry-route-avery.png'));record()
  await p.get_by_role('link',name='Data and settings',exact=True).click()
  async with p.expect_download(timeout=30000) as down: await p.get_by_role('button',name='Create backup',exact=True).click()
  await(await down.value).save_as(str(E/'native/restored-final.atlas'));await shot(p,'restored-final-native-export')
  mainBrowser=await pw.chromium.connect_over_cdp('http://127.0.0.1:25223');mainContext=mainBrowser.contexts[0];mainContext.set_default_timeout(20000);mp=next(p for p in mainContext.pages if p.url.startswith('http://127.0.0.1:25222'));await mp.set_viewport_size({'width':1440,'height':900})
  await mp.get_by_role('link',name='Today',exact=True).click();await expect(mp.get_by_text('Continue workout',exact=True)).to_be_visible();await expect(mp.get_by_text('Synced',exact=True)).to_be_visible()
  for width,height in [(1440,900),(390,844),(320,740)]:
   await mp.set_viewport_size({'width':width,'height':height});await shot(mp,'candidate-release-today-'+str(width))
  print(json.dumps(result,ensure_ascii=False),flush=True)
asyncio.run(main())
