s32proof=[]
native_key='productive-ui-demo-v1'
title='研究手記 / Notes de terrain — 週日'
body='# 閱讀的連續性 / Continuité\n\n'+ '\n\n'.join(f'## 第{i}節 · Observation {i}\n完整保留原文與空白。Café résumé — retour au même endroit.\nDo not lose this authored paragraph when another tab reloads.' for i in range(1,49))+'\n'
for name,url in [
('before31-verified','http://127.0.0.1:19312/frozen/demo/?scene=editor&mode=after'),
('after32-verified','http://127.0.0.1:19511/studies/stillwork/refinement-32/demo/?scene=editor&mode=after')
]:
    context=pui_browser.new_context(viewport={'width':1440,'height':900},accept_downloads=True)
    try:
        older=context.new_page();older.set_default_timeout(10000)
        older.goto(url,wait_until='networkidle');older.locator('.app-shell').wait_for()
        current=context.new_page();current.set_default_timeout(10000)
        current.goto(url,wait_until='networkidle');current.locator('#new-note').click()
        current.locator('#note-title').fill(title);current.locator('#note-body').fill(body)
        current.locator('#save-note').click()
        current.wait_for_function("document.querySelector('#save-state')?.textContent.includes('Saved')")
        before=current.evaluate('(key)=>JSON.parse(localStorage.getItem(key))',native_key)
        current.screenshot(path=str(s32evidence/f'{name}-authored-before-older-tab-reload.png'))
        current.close()
        older.reload(wait_until='networkidle');older.locator('.app-shell').wait_for()
        after=older.evaluate('(key)=>JSON.parse(localStorage.getItem(key))',native_key)
        fields=set(before)|set(after)
        differences=[{'field':field,'before':before.get(field),'after':after.get(field)} for field in fields if before.get(field)!=after.get(field)]
        native_equal=all(before.get(k)==after.get(k) for k in fields if k!='documentView')
        record={'candidate':name,'fullBefore':before,'fullAfterOlderTabReload':after,'differences':differences,'allNativeWorkspaceFieldsEqual':native_equal}
        write_json(s32evidence/f'{name}-complete-multitab-native.json',record)
        current=context.new_page();current.set_default_timeout(10000)
        current.goto(url,wait_until='networkidle');current.locator('.app-shell').wait_for()
        current.screenshot(path=str(s32evidence/f'{name}-fresh-current-tab.png'))
        record['freshCurrentTabNotes']=current.locator('[data-note]').count()
        if name=='after32-verified':
            assert native_equal,record
            assert current.locator('#note-title').input_value()==title
            assert current.locator('#note-body').input_value()==body
            current.locator('#preview-note').click()
            current.locator('#document-preview').wait_for(state='visible')
            current.locator('.document-content').evaluate('(e)=>{e.scrollTo({top:2100,behavior:"instant"});}')
            reading_before=current.locator('.document-content').evaluate('(e)=>e.scrollTop')
            assert reading_before==2100
            current.screenshot(path=str(s32evidence/'after32-reading-before-reload.png'))
            current.reload(wait_until='networkidle')
            current.locator('#document-preview').wait_for(state='visible')
            reading_after=current.locator('.document-content').evaluate('(e)=>e.scrollTop')
            assert reading_after==2100,(reading_before,reading_after)
            current.screenshot(path=str(s32evidence/'after32-reading-after-reload.png'))
            record['readingReload']={'before':reading_before,'after':reading_after}
            record['completeOriginalTitleAndBodyRetained']=True
        else:
            assert not native_equal and record['freshCurrentTabNotes']==0
        write_json(s32evidence/f'{name}-complete-multitab-native.json',record)
        s32proof.append({'candidate':name,'nativePreserved':native_equal,'freshNotes':record['freshCurrentTabNotes'],'readingReload':record.get('readingReload')})
        print('MULTITAB_NATIVE',s32proof[-1])
    finally:
        context.close()
write_json(s32evidence/'matched-multitab-result.json',s32proof)
