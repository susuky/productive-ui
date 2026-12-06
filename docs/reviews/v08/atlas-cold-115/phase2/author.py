fixture=json.loads((D/'authored-fixture.json').read_text())
globals()['fixture']=fixture
authored=[]
for index,r in enumerate(fixture['repairs']):
 if index:
  await page.get_by_role('button',name='← Bench',exact=True).click()
  await page.get_by_role('button',name='＋ Add repair',exact=True).click()
  await page.locator('#bike').wait_for(state='visible')
 for field in ['bike','owner','received','due','problem','notes']:
  await page.locator('#'+field).fill(r[field])
 await page.locator('#status').select_option(r['status'])
 for i,task in enumerate(r['tasks']):
  await page.get_by_role('button',name='＋ Add task',exact=True).click()
  await page.get_by_role('textbox',name='Task '+str(i+1),exact=True).fill(task)
 for i,part in enumerate(r['parts']):
  await page.get_by_role('button',name='＋ Add part',exact=True).click()
  await page.get_by_label('Part '+str(i+1),exact=True).fill(part['name'])
  await page.get_by_role('spinbutton',name='Part '+str(i+1)+' quantity',exact=True).fill(str(part['quantity']))
  await page.get_by_role('spinbutton',name='Part '+str(i+1)+' unit price',exact=True).fill(str(part['unitPrice']))
 if index==0:
  await page.get_by_role('checkbox',name='Complete task 1',exact=True).check()
  await page.get_by_role('button',name='Move task 3 up',exact=True).click()
  await page.get_by_role('button',name='Move task 2 down',exact=True).click()
 else:
  for i in range(len(r['tasks'])):await page.get_by_role('checkbox',name='Complete task '+str(i+1),exact=True).check()
 await page.get_by_role('button',name='Save repair',exact=True).click()
 await page.wait_for_function("document.querySelector('#save-status').textContent==='Saved'")
 actual={field:await page.locator('#'+field).input_value() for field in ['bike','owner','status','received','due','problem','notes']}
 authored.append({'index':index,'url':page.url,'completeValues':actual,'expected':r,'statusText':await page.locator('#save-status').inner_text(),'partsTotal':await page.locator('#parts-total').inner_text()})
 await page.screenshot(path=str(E/('first-authored-'+str(index)+'-desktop.png')),full_page=True)
(E/'initial-authored-ui.json').write_text(json.dumps(authored,ensure_ascii=False,indent=2))
await page.get_by_role('button',name='← Bench',exact=True).click()
await page.get_by_role('button',name='All',exact=True).click()
await page.screenshot(path=str(E/'first-authored-overview-desktop.png'))
await page.set_viewport_size({'width':390,'height':844})
await page.screenshot(path=str(E/'first-authored-overview-phone.png'))
await page.locator('.repair-row').filter(has_text=fixture['repairs'][0]['bike']).click()
await page.locator('#notes').scroll_into_view_if_needed()
await page.screenshot(path=str(E/'first-authored-notes-phone.png'))
await page.locator('#notes').click()
await page.keyboard.press('Control+Home')
for _ in range(28):await page.keyboard.press('Control+ArrowRight')
position=await page.locator('#notes').evaluate('(e)=>({start:e.selectionStart,end:e.selectionEnd})')
original=await page.locator('#notes').input_value()
marker=fixture['middleEdit']
await page.keyboard.insert_text(marker)
inserted=await page.locator('#notes').input_value()
await page.keyboard.press('Control+z')
undone=await page.locator('#notes').input_value()
await page.keyboard.press('Control+Shift+z')
redone=await page.locator('#notes').input_value()
expected=original[:position['start']]+marker+original[position['end']:]
keyboard={'position':position,'original':original,'marker':marker,'expected':expected,'inserted':inserted,'undone':undone,'redone':redone,'insertExact':inserted==expected,'undoExact':undone==original,'redoExact':redone==expected,'keys':['Control+Home','Control+ArrowRight × 28','insert_text','Control+z','Control+Shift+z']}
await page.get_by_role('button',name='Save repair',exact=True).click()
await page.wait_for_function("document.querySelector('#save-status').textContent==='Saved'")
await page.reload()
await page.locator('#notes').wait_for(state='visible')
keyboard['reloaded']=await page.locator('#notes').input_value();keyboard['reloadExact']=keyboard['reloaded']==expected
(E/'keyboard-native-middle-edit.json').write_text(json.dumps(keyboard,ensure_ascii=False,indent=2))
await page.get_by_role('button',name='← Bench',exact=True).click()
await page.locator('#backup-menu summary').click()
async with page.expect_download() as info:await page.get_by_role('button',name='Export backup',exact=True).click()
download=await info.value;await download.save_as(str(E/'first-native-export.json'))
print('AUTHOR_COMPLETE',json.dumps({'records':len(authored),'keyboard':{k:v for k,v in keyboard.items() if k.endswith('Exact')},'export':str(E/'first-native-export.json')}))
