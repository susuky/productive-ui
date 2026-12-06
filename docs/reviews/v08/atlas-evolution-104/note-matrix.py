note_matrix=[]
for width,height in [(1440,960),(390,844),(320,568),(390,480)]:
 for doubled in [False,True]:
  case=str(width)+'x'+str(height)+'-'+('2x' if doubled else 'normal')
  page.evaluate('coldResetText()')
  page.set_viewport_size({'width':width,'height':height})
  page.get_by_role('link',name='今日',exact=True).filter(visible=True).first.click()
  page.get_by_role('button',name='查看訓練',exact=True).click()
  if doubled:safe_eval('coldScaleText()')
  note_button=page.get_by_role('button',name='當日筆記',exact=True)
  note_button.scroll_into_view_if_needed()
  action={'visibleText':note_button.inner_text(),'rect':note_button.bounding_box()}
  note_button.click()
  scale=safe_eval('coldScaleText()') if doubled else None
  area=page.locator('textarea[name=note]')
  assert area.input_value()==expected_note,case+' starting note mismatch'
  suffix=' / 104 '+case
  area.press('Control+End')
  page.keyboard.insert_text(suffix)
  edited=expected_note+suffix
  assert area.input_value()==edited
  area.press('Control+z');undo=area.input_value()==expected_note
  area.press('Control+Shift+z');redo=area.input_value()==edited
  save=page.get_by_role('dialog').get_by_role('button',name='儲存',exact=True)
  save.scroll_into_view_if_needed()
  if doubled:scale=safe_eval('coldScaleText()')
  record={'case':case,'noteAction':action,'scale':scale,'layout':safe_eval('coldMeasure()'),'saveRect':save.bounding_box(),'undoExact':undo,'redoExact':redo,'editedLength':len(edited)}
  if case=='390x480-2x':shot('candidate-final-note-save-390x480-2x.png')
  save.click()
  page.get_by_role('dialog').wait_for(state='hidden')
  page.reload()
  page.get_by_role('button',name='當日筆記',exact=True).click()
  reloaded=page.locator('textarea[name=note]').input_value()
  record['reloadExact']=reloaded==edited
  record['reloadedLength']=len(reloaded)
  assert record['reloadExact'],case+' reloaded note mismatch'
  page.locator('textarea[name=note]').fill(expected_note)
  page.get_by_role('dialog').get_by_role('button',name='儲存',exact=True).click()
  page.get_by_role('dialog').wait_for(state='hidden')
  page.evaluate((ROOT/'docs/reviews/v08/atlas-evolution-104/font-layout-tools.js').read_text())
  note_matrix.append(record)
  (OUT/('candidate-final-'+case+'-note.json')).write_text(json.dumps(record,ensure_ascii=False,indent=2,allow_nan=False))
  emit({'noteFlow':case,'undo':undo,'redo':redo,'reload':record['reloadExact'],'visibleNoteAction':action['visibleText'],'fontFailures':len(scale['failures']) if scale else 0})
(OUT/'candidate-final-note-matrix.json').write_text(json.dumps(note_matrix,ensure_ascii=False,indent=2,allow_nan=False))
page.get_by_role('link',name='今日',exact=True).filter(visible=True).first.click()
emit({'noteMatrixComplete':len(note_matrix)})
