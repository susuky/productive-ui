async def to_data(pg):
    await normal_text(pg)
    await pg.set_viewport_size({'width':1440,'height':960})
    if '#/settings/data' not in pg.url:
        await pg.get_by_role('link',name='Data and settings',exact=True).click()
    if not await pg.get_by_role('button',name='Create backup',exact=True).is_visible():
        await pg.get_by_role('button',name='Import and backup',exact=True).click()
    await pg.get_by_role('button',name='Create backup',exact=True).wait_for()

async def native_import(pg,file,name,count):
    await to_data(pg)
    picker=pg.locator('input[type=file][accept=".atlas,application/octet-stream"]')
    if not await picker.is_visible():
        await pg.get_by_text('Restore from complete backup',exact=True).click()
    await picker.set_input_files(str(file))
    await pg.get_by_role('button',name='Confirm or resume restore',exact=True).wait_for()
    await snap(pg,name+'-preview',False)
    await pg.get_by_role('button',name='Confirm or resume restore',exact=True).click()
    try:
        await pg.get_by_text('Restored '+str(count)+' records and 2 attachments.',exact=True).wait_for(timeout=60000)
    except:
        await snap(pg,name+'-failure',False)
        print('IMPORT ERROR',await pg.get_by_role('alert').all_inner_texts())
        raise
    await snap(pg,name+'-complete',False)
    print('NATIVE IMPORT COMPLETE',name,count)

async def native_export(pg,name):
    await to_data(pg)
    async with pg.expect_download(timeout=60000) as pending:
        await pg.get_by_role('button',name='Create backup',exact=True).click()
    download=await pending.value
    path=E/'exports'/(name+'-'+download.suggested_filename)
    await download.save_as(str(path))
    await snap(pg,name,False)
    print('NATIVE EXPORT',name,str(path),path.stat().st_size)
    return path

async def open_program(pg):
    if not await pg.get_by_role('link',name='Plans',exact=True).is_visible():
        await pg.get_by_text('Plan & review',exact=True).click()
    await pg.get_by_role('link',name='Plans',exact=True).click()
    await pg.get_by_role('button',name='Open program',exact=True).click()

async def draft_fields(pg):
    return await pg.get_by_role('dialog').locator('input,select,textarea').evaluate_all("""es=>es.map(e=>({tag:e.tagName,type:e.type,name:e.name,aria:e.getAttribute('aria-label'),placeholder:e.getAttribute('placeholder'),value:e.value}))""")

async def read_full_draft(pg,name):
    await open_program(pg)
    await pg.get_by_role('button',name='Add session',exact=True).click()
    await pg.get_by_role('textbox',name='Plan name',exact=True).wait_for()
    if not await pg.get_by_role('textbox',name='Plan notes',exact=True).is_visible():
        await pg.get_by_text('Rest and notes',exact=True).click()
    fields=await draft_fields(pg)
    (E/'raw'/(name+'-all-draft-fields.json')).write_text(json.dumps(fields,ensure_ascii=False,indent=2))
    await snap(pg,name,False)
    await pg.get_by_role('textbox',name='Plan notes',exact=True).scroll_into_view_if_needed()
    await snap(pg,name+'-full-note',False)
    return fields

async def close_plan(pg):
    await pg.get_by_role('dialog').get_by_role('button',name='Close',exact=True).last.click()
    await pg.get_by_role('dialog').wait_for(state='hidden')

async def author_full_draft(pg,name):
    await open_program(pg)
    await pg.get_by_role('button',name='Add session',exact=True).click()
    await pg.get_by_role('textbox',name='Plan name',exact=True).fill(pending_values['name'])
    await pg.get_by_role('combobox',name='Date',exact=True).select_option('7')
    await pg.get_by_role('button',name='Add exercises',exact=True).click()
    for exercise in ['Barbell Squat','Romanian Deadlift']:
        await pg.get_by_role('checkbox',name=exercise,exact=True).check()
    await pg.get_by_role('button',name='Add 2 exercises',exact=True).click()
    for i in range(2):
        for n in ['count','weight','reps']:
            await pg.locator('input[name='+n+str(i)+']').fill(pending_values[n+str(i)])
        row=pg.get_by_role('region',name='Exercise '+str(i+1),exact=True)
        await row.get_by_text('More options',exact=True).click()
        await row.get_by_text('Technique, velocity and rest',exact=True).click()
        await row.get_by_role('spinbutton',name='Rest seconds for this set',exact=True).fill(['180','120'][i])
        await row.get_by_role('textbox',name='Technique notes',exact=True).fill(corpus['sessions'][3]['exercises'][i]['note'])
    await pg.get_by_text('Rest and notes',exact=True).click()
    await pg.locator('input[name=planRestSeconds]').fill(pending_values['planRestSeconds'])
    await pg.get_by_role('textbox',name='Plan notes',exact=True).fill(pending_values['note'])
    source_fields=await draft_fields(pg)
    await snap(pg,name+'-authored',False)
    await close_plan(pg)
    await pg.reload(wait_until='domcontentloaded')
    await pg.get_by_role('button',name='Add session',exact=True).click()
    await pg.get_by_text('Rest and notes',exact=True).click()
    reloaded_fields=await draft_fields(pg)
    assert reloaded_fields==source_fields
    assert await pg.get_by_role('textbox',name='Plan notes',exact=True).input_value()==pending_values['note']
    (E/'raw'/(name+'-all-draft-fields.json')).write_text(json.dumps(source_fields,ensure_ascii=False,indent=2))
    await snap(pg,name+'-reloaded',False)
    await close_plan(pg)
    print('FULL DRAFT RELOAD EXACT',name,len(source_fields))
    return source_fields

async def open_workout(pg,title):
    await pg.get_by_role('link',name='Workouts',exact=True).click()
    await pg.get_by_role('heading',name=title,exact=True).click()
    await pg.get_by_role('button',name='Workout notes',exact=True).wait_for()

async def edit_logged_reps(pg,name):
    await open_workout(pg,'Upper B — the stable bench setup')
    block=pg.locator('section.block-panel').filter(has=pg.get_by_role('button',name='Analyze Bench Press',exact=True))
    reps=block.get_by_role('spinbutton',name='Set 6 Reps',exact=True)
    assert await reps.input_value()=='6'
    await reps.click()
    await reps.press('ControlOrMeta+A')
    await reps.press_sequentially('5')
    await reps.press('ControlOrMeta+z')
    undo=await reps.input_value()
    await reps.press('ControlOrMeta+Shift+z')
    redo=await reps.input_value()
    await reps.press('Tab')
    await block.get_by_role('button',name='Edit set 6',exact=True).wait_for()
    await snap(pg,name+'-tab',False)
    await pg.reload(wait_until='domcontentloaded')
    await pg.get_by_role('button',name='Workout notes',exact=True).wait_for()
    value=await block.get_by_role('spinbutton',name='Set 6 Reps',exact=True).input_value()
    await snap(pg,name+'-reloaded',False)
    event('F4-'+name,{'undo':undo,'redo':redo,'afterTabReload':value,'recordedActionPresent':await block.get_by_role('button',name='Edit set 6',exact=True).count()})
    assert (undo,redo,value)==('6','5','5')
