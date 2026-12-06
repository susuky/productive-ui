r40out=ordinary40/'evidence/workspace'
r40out.mkdir(parents=True,exist_ok=True)
w40original=repo/'evidence/v08/ordinary-cold-39/workspace-export-before.json'
def rect40(page,selector):
    return page.locator(selector).first.evaluate("(e)=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return {x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom,font:s.fontSize,lineHeight:s.lineHeight,text:e.innerText,scrollHeight:e.scrollHeight,clientHeight:e.clientHeight}}")
def text40(page,label):
    result=page.evaluate("async()=>{const m=await import('/text-enlargement.mjs');return await m.enlargeText(2)}")
    write_json(r40out/(label+'-text2x.json'),result)
    return result
def workspace40(phase):
    context=pui_browser.new_context(viewport={'width':1440,'height':900},accept_downloads=True,reduced_motion='reduce')
    page=context.new_page();page.set_default_timeout(12000)
    events=[];page.on('pageerror',lambda e:events.append(str(e)))
    result={'phase':phase,'observedAt':datetime.now(timezone.utc).isoformat(),'pageErrors':events,'views':[]}
    base='http://127.0.0.1:19520/'+phase+'/workspace/demo/'
    try:
        page.goto(base,wait_until='networkidle')
        page.screenshot(path=str(r40out/(phase+'-first-desktop.png')))
        result['emptyHeading']=page.locator('h1').first.inner_text()
        page.locator('.demo-options>summary').click()
        result['workspaceMenu']=page.locator('.demo-options-panel').inner_text()
        with page.expect_file_chooser() as pick:
            page.locator('#import-workspace').click()
        pick.value.set_files(str(w40original))
        page.locator('#confirm-notes-import').click()
        page.locator('#notes-import-dialog').wait_for(state='hidden')
        for label,width,height in [('desktop',1440,900),('phone390',390,844),('phone360',360,640)]:
            page.set_viewport_size({'width':width,'height':height})
            page.goto(base+'?scene=inbox&mode=after',wait_until='networkidle')
            page.locator('[data-ticket="2"]').click()
            page.locator('.thread-content').evaluate('(e)=>e.scrollTop=0')
            text40(page,phase+'-'+label+'-conversation')
            page.screenshot(path=str(r40out/(phase+'-'+label+'-conversation-2x.png')))
            result['views'].append({'view':label,'conversation':{'title':rect40(page,'.thread-content h2'),'message':rect40(page,'.original-message'),'person':rect40(page,'.thread-person'),'avatarCount':page.locator('.thread-top>.avatar').count(),'horizontalOverflow':page.evaluate('document.documentElement.scrollWidth>innerWidth')}})
            page.goto(base+'?scene=analytics&mode=after',wait_until='networkidle')
            text40(page,phase+'-'+label+'-analytics')
            page.screenshot(path=str(r40out/(phase+'-'+label+'-analytics-2x.png')))
            result['views'][-1]['analytics']={'range':rect40(page,'.activity-range'),'heading':rect40(page,'.workspace-heading'),'toolbar':rect40(page,'.workspace-toolbar'),'select':rect40(page,'#date-range'),'tabs':rect40(page,'.view-tabs'),'horizontalOverflow':page.evaluate('document.documentElement.scrollWidth>innerWidth')}
        page.set_viewport_size({'width':1440,'height':900})
        page.goto(base+'?scene=editor&mode=after',wait_until='networkidle')
        page.locator('#notes-search').fill('a phrase that matches no authored document 43891')
        page.screenshot(path=str(r40out/(phase+'-document-no-results.png')))
        result['noResults']={'editorVisible':page.locator('.editor-panel').is_visible(),'selectedTitle':page.locator('#note-title').input_value() if page.locator('#note-title').count() else None,'matchingRows':page.locator('[data-note]:visible').count(),'emptyMessage':page.locator('.editor-search-empty').inner_text() if page.locator('.editor-search-empty').count() else None}
        page.locator('#notes-search').fill('')
        page.set_viewport_size({'width':360,'height':640})
        page.goto(base+'?scene=editor&mode=after',wait_until='networkidle')
        page.locator('[data-note]').first.click()
        text40(page,phase+'-phone360-document')
        page.screenshot(path=str(r40out/(phase+'-phone360-document-2x.png')))
        result['outline']={'visibleWithoutActions':page.locator('.outline-menu>summary').is_visible(),'header':rect40(page,'.workspace-heading'),'horizontalOverflow':page.evaluate('document.documentElement.scrollWidth>innerWidth')}
        if phase=='after':
            page.locator('.outline-menu>summary').click()
            result['outline']['menuVisible']=page.locator('.outline-menu-items').is_visible()
            choices=page.locator('.outline-menu-items button')
            result['outline']['headings']=choices.count()
            if choices.count():choices.last.click()
            result['outline']['closedAfterJump']=not page.locator('.outline-menu').evaluate('(e)=>e.open')
            page.screenshot(path=str(r40out/(phase+'-outline-direct-jump.png')))
        page.set_viewport_size({'width':1440,'height':900})
        page.goto(base+'?scene=inbox&mode=after',wait_until='networkidle')
        page.locator('.demo-options>summary').click()
        with page.expect_download() as downloaded:page.locator('#export-workspace').click()
        nativepath=r40out/(phase+'-native-after.json');downloaded.value.save_as(str(nativepath))
        original=json.loads(w40original.read_text());final=json.loads(nativepath.read_text())
        def full_diff(a,b,p='$',differences=None):
            differences=[] if differences is None else differences
            if type(a)!=type(b):differences.append({'path':p,'before':a,'after':b})
            elif isinstance(a,dict):
                for key in dict.fromkeys([*a,*b]):full_diff(a.get(key),b.get(key),p+'.'+key,differences)
            elif isinstance(a,list):
                for i in range(max(len(a),len(b))):full_diff(a[i] if i<len(a) else None,b[i] if i<len(b) else None,p+'['+str(i)+']',differences)
            elif a!=b:differences.append({'path':p,'before':a,'after':b})
            return differences
        result['allNativeDifferences']=full_diff(original,final)
        result['recordDifferences']={key:full_diff(original['workspace'][key],final['workspace'][key]) for key in ['tickets','notes','activity']}
        result['completed']=True
    except Exception as exc:
        result['error']=str(exc);result['completed']=False
        page.screenshot(path=str(r40out/(phase+'-first-failure.png')))
    finally:
        write_json(r40out/(phase+'-observations.json'),result)
        context.close()
    print('WORKSPACE40',phase,json.dumps({'completed':result['completed'],'error':result.get('error'),'pageErrors':events,'noResults':result.get('noResults'),'outline':result.get('outline'),'recordDifferences':{k:len(v) for k,v in result.get('recordDifferences',{}).items()}},ensure_ascii=False))
    return result
workspace40before=workspace40('before')
workspace40after=workspace40('after')
