def diff40(a,b,p='$',out=None):
    out=[] if out is None else out
    if type(a)!=type(b):out.append({'path':p,'before':a,'after':b})
    elif isinstance(a,dict):
        for key in dict.fromkeys([*a,*b]):diff40(a.get(key),b.get(key),p+'.'+key,out)
    elif isinstance(a,list):
        for idx in range(max(len(a),len(b))):diff40(a[idx] if idx<len(a) else None,b[idx] if idx<len(b) else None,p+'['+str(idx)+']',out)
    elif a!=b:out.append({'path':p,'before':a,'after':b})
    return out

def coffee40(phase):
    out=ordinary40/'evidence/coffee-candidate01';out.mkdir(parents=True,exist_ok=True)
    originalfile=repo/'evidence/v08/ordinary-cold-39/coffee-export-before.json'
    original=json.loads(originalfile.read_text())
    context=pui_browser.new_context(viewport={'width':1440,'height':900},accept_downloads=True,reduced_motion='reduce')
    page=context.new_page();page.set_default_timeout(12000)
    errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    result={'phase':phase,'observedAt':datetime.now(timezone.utc).isoformat(),'pageErrors':errors,'views':[],'filterChecks':[]}
    base='http://127.0.0.1:19520/'+phase+'/coffee/'
    try:
        page.goto(base,wait_until='networkidle')
        page.screenshot(path=str(out/(phase+'-first-desktop.png')))
        result['desktopIllustration']=rect40(page,'#noteDetail .coffee-art')
        page.locator('#dataMenu>summary').click()
        with page.expect_file_chooser() as picker:page.locator('#importNotes').click()
        picker.value.set_files(str(originalfile))
        expected=sum(not n['archived'] for n in original['notes'])
        page.wait_for_function('(expected)=>document.querySelector("#allCount").textContent===String(expected)',arg=expected)
        if page.locator('[data-dismiss]:visible').count():page.locator('[data-dismiss]').click()
        for label,width,height in [('desktop',1440,900),('phone390',390,844),('phone360',360,640)]:
            page.set_viewport_size({'width':width,'height':height})
            page.goto(base,wait_until='networkidle')
            enlarged=page.evaluate("async()=>{const m=await import('/text-enlargement.mjs');return await m.enlargeText(2)}")
            write_json(out/(phase+'-'+label+'-text2x.json'),enlarged)
            page.screenshot(path=str(out/(phase+'-'+label+'-list-2x.png')))
            result['views'].append({'view':label,'title':rect40(page,'.list-heading'),'firstNote':rect40(page,'#noteList .note'),'filters':rect40(page,'.filter-row'),'method':rect40(page,'#methodFilter'),'sort':rect40(page,'#sortNotes'),'horizontalOverflow':page.evaluate('document.documentElement.scrollWidth>innerWidth'),'visibleNoteCount':page.locator('#noteList .note').count()})
        for value in ['', 'V60 手沖','義式濃縮','愛樂壓','法式濾壓','冷萃','其他']:
            page.locator('#methodFilter').select_option(value=value)
            expectednotes=[n for n in original['notes'] if not n['archived'] and (not value or n['method']==value)]
            actual=page.locator('#noteList [data-open]').evaluate_all('(els)=>els.map(e=>e.dataset.open)')
            result['filterChecks'].append({'method':value,'expectedIds':sorted(n['id'] for n in expectednotes),'actualIds':sorted(actual),'pass':sorted(n['id'] for n in expectednotes)==sorted(actual)})
        page.locator('#methodFilter').select_option(value='')
        page.locator('#favoriteNotes').click()
        expectedfavorites=sorted(n['id'] for n in original['notes'] if not n['archived'] and n['favorite'])
        actualfavorites=sorted(page.locator('#noteList [data-open]').evaluate_all('(els)=>els.map(e=>e.dataset.open)'))
        result['favorite']={'expectedIds':expectedfavorites,'actualIds':actualfavorites,'pass':expectedfavorites==actualfavorites}
        page.locator('#allNotes').click()
        page.locator('#sortNotes').select_option(value='rating')
        result['ratingOrder']=page.locator('#noteList [data-open]').evaluate_all('(els)=>els.map(e=>e.dataset.open)')
        page.locator('#sortNotes').select_option(value='newest')
        page.locator('#dataMenu>summary').click()
        with page.expect_download() as downloaded:page.locator('#exportNotes').click()
        dest=out/(phase+'-native-after.json');downloaded.value.save_as(str(dest))
        exported=json.loads(dest.read_text())
        result['allNativeDifferences']=diff40(original,exported)
        result['noteDifferences']=diff40(original['notes'],exported['notes'])
        if phase=='after':
            page.set_viewport_size({'width':390,'height':844});page.goto(base,wait_until='networkidle')
            page.locator('#dataMenu>summary').click();page.locator('#removeExamples').click()
            result['removeExamples']={'menuClosed':not page.locator('#dataMenu').evaluate('(e)=>e.open'),'confirmationOpen':page.locator('#confirmDialog').evaluate('(e)=>e.open')}
            page.locator('#cancelRemove').click()
            page.evaluate('async()=>{await navigator.serviceWorker.ready}')
            page.reload(wait_until='networkidle')
            result['serviceWorker']=page.evaluate('({controlled:!!navigator.serviceWorker.controller,script:navigator.serviceWorker.controller?.scriptURL})')
            context.set_offline(True)
            page.reload(wait_until='domcontentloaded');page.locator('#noteList .note').first.wait_for()
            result['offline']={'notes':page.locator('#noteList .note').count(),'title':page.title()}
            page.screenshot(path=str(out/(phase+'-offline.png')))
            context.set_offline(False)
        result['completed']=True
    except Exception as exc:
        result['completed']=False;result['error']=str(exc)
        page.screenshot(path=str(out/(phase+'-first-failure.png')))
    finally:
        write_json(out/(phase+'-observations.json'),result);context.close()
    print('COFFEE40',phase,json.dumps({'completed':result['completed'],'error':result.get('error'),'pageErrors':errors,'filters':result.get('filterChecks'),'nativeDifferences':len(result.get('noteDifferences',[])),'views':[{'view':v['view'],'firstY':v['firstNote']['y'],'overflow':v['horizontalOverflow']} for v in result['views']],'offline':result.get('offline')},ensure_ascii=False))
    return result
coffee40before=coffee40('before')
coffee40after=coffee40('after')
