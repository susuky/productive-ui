async def read_full_ui(pg,label,view={'width':1440,'height':960}):
 await pg.set_viewport_size(view)
 reports=[]
 for si,session in enumerate(sessions):
  await pg.get_by_role('link',name='訓練',exact=True).first.click()
  await pg.get_by_text(session['data']['name'],exact=True).click()
  await pg.locator('.routine-block').first.wait_for()
  for toggle in await pg.locator('.set-completed-toggle[aria-expanded="false"]').all():
   await toggle.click()
  blocks=sorted([r for r in records if r['kind']=='blocks' and r['data']['sessionId']==session['id']],key=lambda r:r['data'].get('position',0))
  actual=[]
  for block in await pg.locator('.routine-block').all():
   actual.append(await block.locator('.routine-set-table tbody input,.routine-set-table tbody select').evaluate_all("els=>els.map(e=>({label:e.getAttribute('aria-label'),value:e.value,tag:e.tagName,disabled:e.disabled}))"))
  expected=[]
  for block in blocks:
   sets=sorted([r for r in records if r['kind']=='sets' and r['data']['blockId']==block['id']],key=lambda r:r['data'].get('position',0))
   expected.append([str(r['data'][k]).removesuffix('.0') for r in sets for k in ['weight','reps','effort']])
  values=[[v['value'] for v in b] for b in actual]
  assert values==expected,(values,expected)
  await pg.get_by_role('button',name='當日筆記',exact=True).click()
  note=pg.get_by_role('dialog').locator('textarea')
  full=await note.input_value()
  assert full==session['data']['note'],(si,len(full))
  await note.click();await pg.keyboard.press('Control+End')
  await pg.screenshot(path=str(E/f'{label}-session-{si+1}-note-end.png'))
  report={'session_id':session['id'],'name':session['data']['name'],'full_note':full,'note_chars':len(full),'note_exact':full==session['data']['note'],'expected_block_ids':[b['id'] for b in blocks],'expected_values':expected,'actual_controls':actual,'values_exact':values==expected,'all_controls_enabled':all(not v['disabled'] for b in actual for v in b)}
  reports.append(report)
  await pg.get_by_role('dialog').get_by_role('button',name='關閉',exact=True).click()
  await pg.evaluate('window.scrollTo(0,0)')
  await pg.screenshot(path=str(E/f'{label}-session-{si+1}.png'))
 (E/(label+'.json')).write_text(json.dumps(reports,ensure_ascii=False,indent=2))
 print(label,[(x['name'],x['note_chars'],x['note_exact'],x['values_exact']) for x in reports])
 return reports
