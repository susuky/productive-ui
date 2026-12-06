native40dir=ordinary40/'evidence/final-native-replay'
native40dir.mkdir(parents=True,exist_ok=True)
native40results=[]
for slug,source in [('coffee',ordinary40/'evidence/coffee-candidate02/after-native-after.json'),('pottery',ordinary40/'evidence/pottery-candidate01/after-native-after.json'),('workspace',ordinary40/'evidence/workspace-candidate02/after-native-after.json')]:
    context=pui_browser.new_context(viewport={'width':1440,'height':900},accept_downloads=True,reduced_motion='reduce')
    page=context.new_page();page.set_default_timeout(12000)
    result={'app':slug,'observedAt':datetime.now(timezone.utc).isoformat(),'source':str(source.relative_to(repo))}
    errors=[];page.on('pageerror',lambda e:errors.append(str(e)));result['pageErrors']=errors
    suffix=slug+'/demo/' if slug=='workspace' else slug+'/'
    try:
        page.goto('http://127.0.0.1:19520/after/'+suffix,wait_until='networkidle')
        original=json.loads(source.read_text())
        if slug=='coffee':
            page.locator('#dataMenu>summary').click()
            with page.expect_file_chooser() as chooser:page.locator('#importNotes').click()
            chooser.value.set_files(str(source))
            page.wait_for_function('(n)=>document.querySelector("#allCount").textContent===String(n)',arg=sum(not n['archived'] for n in original['notes']))
        elif slug=='pottery':
            page.locator('#data-menu-button').click()
            with page.expect_file_chooser() as chooser:page.get_by_role('menuitem',name='匯入課程資料').click()
            chooser.value.set_files(str(source))
            page.locator('#submit-form').click();page.locator('#modal').wait_for(state='hidden')
        else:
            page.locator('.demo-options>summary').click()
            with page.expect_file_chooser() as chooser:page.locator('#import-workspace').click()
            chooser.value.set_files(str(source))
            page.locator('#confirm-notes-import').click();page.locator('#notes-import-dialog').wait_for(state='hidden')
        page.reload(wait_until='networkidle')
        if slug=='coffee':page.locator('#dataMenu>summary').click()
        elif slug=='pottery':page.locator('#data-menu-button').click()
        else:page.locator('.demo-options>summary').click()
        with page.expect_download() as downloaded:
            if slug=='coffee':page.locator('#exportNotes').click()
            elif slug=='pottery':page.get_by_role('menuitem',name='下載資料備份').click()
            else:page.locator('#export-workspace').click()
        dest=native40dir/(slug+'-fresh-native.json');downloaded.value.save_as(str(dest))
        final=json.loads(dest.read_text());result['completeDifferences']=diff40(original,final)
        if slug=='coffee':result['recordDifferences']=diff40(original['notes'],final['notes'])
        elif slug=='pottery':result['recordDifferences']=diff40(original['classes'],final['classes'])
        else:result['recordDifferences']=diff40(original['workspace'],final['workspace'])
        page.screenshot(path=str(native40dir/(slug+'-fresh-reloaded.png')))
        page.evaluate('async()=>{await navigator.serviceWorker.ready}')
        page.reload(wait_until='networkidle')
        result['serviceWorker']=page.evaluate('({controlled:!!navigator.serviceWorker.controller,script:navigator.serviceWorker.controller?.scriptURL})')
        context.set_offline(True);page.reload(wait_until='domcontentloaded')
        if slug=='coffee':page.locator('#noteList .note').first.wait_for()
        elif slug=='pottery':page.locator('.course-item').first.wait_for()
        else:page.locator('.app-shell').wait_for()
        result['offline']={'title':page.title(),'bodyTextLength':len(page.locator('body').inner_text())}
        page.screenshot(path=str(native40dir/(slug+'-fresh-offline.png')))
        result['completed']=True
    except Exception as exc:
        result['completed']=False;result['error']=str(exc)
        page.screenshot(path=str(native40dir/(slug+'-first-failure.png')))
    finally:
        write_json(native40dir/(slug+'-observations.json'),result)
        context.close();native40results.append(result)
    print('NATIVE40',slug,json.dumps({'completed':result['completed'],'error':result.get('error'),'completeDifferences':result.get('completeDifferences'),'recordDifferences':len(result.get('recordDifferences',[])),'offline':result.get('offline'),'pageErrors':errors},ensure_ascii=False))
metric40files=[]
for p in (ordinary40/'evidence').rglob('*text2x.json'):
    entry=json.loads(p.read_text())
    metric40files.append({'path':str(p.relative_to(ordinary40/'evidence')),'elementCount':entry.get('elementCount'),'factor':entry.get('factor'),'fontMismatchCount':entry.get('fontMismatchCount'),'numericLineHeightMismatchCount':entry.get('numericLineHeightMismatchCount'),'appearanceMismatchCount':entry.get('appearanceMismatchCount')})
write_json(ordinary40/'evidence/text-enlargement-summary.json',metric40files)
print('TEXT40',len(metric40files),'observations',sum(x['elementCount'] for x in metric40files),'element measurements; bad',sum(bool(x['fontMismatchCount'] or x['numericLineHeightMismatchCount'] or x['appearanceMismatchCount']) for x in metric40files))
