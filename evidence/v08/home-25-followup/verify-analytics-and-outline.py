from playwright.sync_api import expect
analytics_pairs=[]
for label,origin in [('before','http://127.0.0.1:6590'),('after','http://127.0.0.1:5840')]:
  for doubled in [False,True]:
    tag='analytics-'+label+'-'+('2x' if doubled else 'normal')
    ac=pui_browser.new_context(viewport={'width':320,'height':568},accept_downloads=True)
    ap=ac.new_page()
    try:
      ap.goto(origin+'/demo/?scene=analytics&mode=after',wait_until='networkidle')
      ap.locator('[data-view="table"]').click()
      if doubled:font=h25_double_text(ap,tag)
      box=ap.locator('.table-wrap')
      box.hover();ap.mouse.wheel(700,0)
      ap.wait_for_function("document.querySelector('.table-wrap').scrollLeft>0")
      geometry=box.evaluate("""e=>({scrollLeft:e.scrollLeft,rect:e.getBoundingClientRect().toJSON(),date:e.querySelector('tbody td').getBoundingClientRect().toJSON(),dateText:e.querySelector('tbody td').textContent,header:e.querySelector('th').getBoundingClientRect().toJSON(),visibleRowText:e.querySelector('tbody tr').textContent,overflow:document.documentElement.scrollWidth-innerWidth})""")
      ap.screenshot(path=str(h25raw/(tag+'-scrolled-right.png')))
      with ap.expect_download() as pending:ap.locator('#export-data').click()
      download=pending.value;csvfile=h25raw/(tag+'.csv');download.save_as(str(csvfile))
      row={'label':label,'doubled':doubled,'geometry':geometry,'csv':str(csvfile.relative_to(repo)),'suggestedFilename':download.suggested_filename}
      analytics_pairs.append(row)
      if label=='after':
        assert geometry['date']['left']>=geometry['rect']['left']-1
        assert geometry['date']['right']<=geometry['rect']['right']+1
        assert geometry['overflow']==0
    finally:ac.close()
csvs=[(repo/r['csv']).read_bytes() for r in analytics_pairs]
assert all(c==csvs[0] for c in csvs)
(h25raw/'analytics-date-comparison.json').write_text(json.dumps({'observedAt':datetime.now(timezone.utc).isoformat(),'actualCsvFilesEqual':True,'pairs':analytics_pairs},indent=2)+'\n')
print('HOME25_ANALYTICS',json.dumps(analytics_pairs))
# Headings appear and disappear using the real editor and its actual Undo.
oc=pui_browser.new_context(viewport={'width':1440,'height':900})
op=oc.new_page()
try:
  op.goto('http://127.0.0.1:5840/demo/?scene=editor&mode=after',wait_until='networkidle')
  saved_body=op.locator('#note-body').input_value()
  assert op.locator('.outline').is_visible()
  op.locator('#note-body').fill(home_input['paragraphs'][0])
  assert not op.locator('.outline').is_visible()
  op.locator('#undo-edit').click()
  expect(op.locator('#note-body')).to_have_value(saved_body)
  assert op.locator('.outline').is_visible()
  op.screenshot(path=str(h25raw/'outline-restored-after-undo.png'))
  (h25raw/'outline-content-states.json').write_text(json.dumps({'observedAt':datetime.now(timezone.utc).isoformat(),'originalFullBody':saved_body,'withHeadingsVisible':True,'plainBodyOutlineRemoved':True,'undoRestoredFullBodyAndOutline':True},ensure_ascii=False,indent=2)+'\n')
finally:oc.close()
