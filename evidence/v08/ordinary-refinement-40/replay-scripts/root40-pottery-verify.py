def pottery40(phase):
    out=ordinary40/'evidence/pottery-candidate01';out.mkdir(parents=True,exist_ok=True)
    originalfile=repo/'evidence/v08/ordinary-cold-39/pottery-export-before.json'
    original=json.loads(originalfile.read_text())
    longclass=next(c for c in original['classes'] if c['id']=='cmxb9fg8o0')
    context=pui_browser.new_context(viewport={'width':1440,'height':900},accept_downloads=True,reduced_motion='reduce')
    page=context.new_page();page.set_default_timeout(12000)
    errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    result={'phase':phase,'observedAt':datetime.now(timezone.utc).isoformat(),'pageErrors':errors,'views':[]}
    base='http://127.0.0.1:19520/'+phase+'/pottery/'
    def native(label):
        page.locator('#data-menu-button').click()
        with page.expect_download() as downloaded:page.get_by_role('menuitem',name='下載資料備份').click()
        dest=out/(phase+'-'+label+'.json');downloaded.value.save_as(str(dest))
        return json.loads(dest.read_text())
    def enlarge(label):
        data=page.evaluate("async()=>{const m=await import('/text-enlargement.mjs');return await m.enlargeText(2)}")
        write_json(out/(phase+'-'+label+'-text2x.json'),data)
    try:
        page.goto(base,wait_until='networkidle')
        page.locator('#data-menu-button').click()
        with page.expect_file_chooser() as picker:page.get_by_role('menuitem',name='匯入課程資料').click()
        picker.value.set_files(str(originalfile));page.locator('#submit-form').click()
        page.locator('#modal').wait_for(state='hidden')
        baseline=native('imported-native')
        result['importDifferences']=diff40(original,baseline)
        if page.locator('#dismiss-feedback:visible').count():page.locator('#dismiss-feedback').click()
        for label,width,height in [('desktop',1440,900),('phone390',390,844),('phone360',360,640)]:
            page.set_viewport_size({'width':width,'height':height})
            page.goto(base+'?month=2026-12&class='+longclass['id'],wait_until='networkidle')
            enlarge(label+'-detail')
            page.screenshot(path=str(out/(phase+'-'+label+'-detail-2x.png')))
            result['views'].append({'view':label,'heading':rect40(page,'.detail-heading'),'title':rect40(page,'#detail-title'),'firstPerson':rect40(page,'#enrolled-roster tr[data-person]'),'horizontalOverflow':page.evaluate('document.documentElement.scrollWidth>innerWidth')})
            if width<901:
                page.locator('[data-action="back"]').click()
                page.screenshot(path=str(out/(phase+'-'+label+'-list-2x.png')))
                result['views'][-1]['list']={'month':rect40(page,'.month-toolbar'),'tools':rect40(page,'.course-tools'),'search':rect40(page,'#search'),'firstCourse':rect40(page,'.course-item'),'horizontalOverflow':page.evaluate('document.documentElement.scrollWidth>innerWidth')}
        page.set_viewport_size({'width':1440,'height':900})
        page.goto(base+'?month=2026-12&class='+longclass['id'],wait_until='networkidle')
        page.locator('[data-action="course-name"]').click()
        result['fullTitle']={'text':page.locator('.full-course-name').inner_text(),'equalsOriginal':page.locator('.full-course-name').inner_text()==longclass['title']}
        page.screenshot(path=str(out/(phase+'-full-title.png')))
        page.locator('#modal [data-action="close-dialog"]').click()
        page.locator('#search').fill('Morgan')
        page.locator('[data-action="select-class"]').first.click()
        result['search']={'cancelledOpen':page.locator('.cancelled-section').evaluate('(e)=>e.open'),'matchingPersonVisible':page.locator('tr[data-person="pmxb9dkt02"]').is_visible(),'query':page.locator('#search').input_value()}
        page.screenshot(path=str(out/(phase+'-cancelled-search.png')))
        page.goto(base+'?month=2026-12&class='+longclass['id'],wait_until='networkidle')
        page.locator('[data-action="attendance"][data-person="pmxb9g4oa1"]').click()
        clicks=1
        if phase=='before':
            page.get_by_role('menuitemradio',name='出席',exact=True).click();clicks+=1
        changed=native('attendance-present')
        result['attendance']={'clicks':clicks,'differences':diff40(baseline,changed),'state':next(p for c in changed['classes'] if c['id']==longclass['id'] for p in c['people'] if p['id']=='pmxb9g4oa1').get('attendance')}
        page.screenshot(path=str(out/(phase+'-attendance-present.png')))
        page.locator('#undo-button').click()
        restored=native('attendance-restored')
        result['undoDifferences']=diff40(baseline['classes'],restored['classes'])
        if phase=='after':
            page.locator('[data-action="person-menu"][data-person="pmxb9g4oa1"]').click()
            page.get_by_role('menuitemradio',name='標記缺席',exact=True).click()
            absent=native('attendance-absent')
            result['absentDifferences']=diff40(restored,absent)
            page.locator('#undo-button').click()
            page.locator('[data-action="person-menu"][data-person="pmxb9g4oa1"]').click()
            page.get_by_role('menuitem',name='編輯報名',exact=True).click()
            result['editPerson']={'name':page.locator('#modal [name="name"]').input_value(),'note':page.locator('#modal [name="note"]').input_value()}
            page.locator('#modal button[aria-label="關閉"]').click()
        final=native('native-after')
        result['allNativeDifferences']=diff40(original,final)
        result['classDifferences']=diff40(original['classes'],final['classes'])
        page.reload(wait_until='networkidle')
        fresh=native('native-reloaded')
        result['reloadDifferences']=diff40(final,fresh)
        result['completed']=True
    except Exception as exc:
        result['completed']=False;result['error']=str(exc)
        page.screenshot(path=str(out/(phase+'-first-failure.png')))
    finally:
        write_json(out/(phase+'-observations.json'),result);context.close()
    print('POTTERY40',phase,json.dumps({'completed':result['completed'],'error':result.get('error'),'pageErrors':errors,'search':result.get('search'),'attendance':result.get('attendance'),'classDifferences':len(result.get('classDifferences',[])),'undoDifferences':result.get('undoDifferences'),'reloadDifferences':result.get('reloadDifferences'),'views':[{'view':v['view'],'headingHeight':v['heading']['height'],'personY':v['firstPerson']['y'],'overflow':v['horizontalOverflow'],'list':v.get('list')} for v in result['views']]},ensure_ascii=False))
    return result
pottery40before=pottery40('before')
pottery40after=pottery40('after')
