from playwright.sync_api import expect
h25_matrix=[]
matrix_source=h25raw/'workspace-original-download.json'
matrix_original=json.loads(matrix_source.read_text())['workspace']
matrix_new=next(n for n in matrix_original['noteDrafts'] if n['title']=='冬季場記｜尚未儲存的分鏡索引')
matrix_failures=[]
for width,height in [(1440,900),(1024,768),(390,844),(320,568),(390,420)]:
  for doubled in [False,True]:
    label=f'matrix-final-{width}x{height}-'+('2x' if doubled else 'normal')
    print('H25_MATRIX_START',label,flush=True)
    mc=pui_browser.new_context(viewport={'width':width,'height':height},accept_downloads=True)
    mp=mc.new_page()
    try:
      mp.goto('http://127.0.0.1:5840/demo/?scene=inbox&mode=after',wait_until='networkidle')
      import_whole(mp,matrix_source)
      expect(mp.locator('#toast')).to_have_text('Workspace imported.')
      h25_scene(mp,'editor')
      fonts=[]
      if doubled:fonts.append(h25_double_text(mp,label+'-list'))
      mp.locator('#notes-search').fill('No shortened endings')
      visible=mp.locator('.note-row:visible')
      assert visible.count()==1,visible.count()
      expect(visible).to_contain_text(matrix_new['title'])
      mp.screenshot(path=str(h25raw/(label+'-search.png')))
      visible.click()
      if doubled:fonts.append(h25_double_text(mp,label+'-editor'))
      expect(mp.locator('#note-title')).to_have_value(matrix_new['title'])
      expect(mp.locator('#note-body')).to_have_value(matrix_new['body'])
      marker=f'\n\n矩陣場記 {width}×{height} / '+('放大文字' if doubled else '原字級')+'：保留這一行的完整結尾。'
      expected=matrix_new['body']+marker
      mp.locator('#note-body').focus();mp.locator('#note-body').press('Control+End');mp.keyboard.insert_text(marker)
      expect(mp.locator('#note-body')).to_have_value(expected)
      assert mp.locator('#toast').is_hidden()
      mp.screenshot(path=str(h25raw/(label+'-last-input.png')))
      edit_geometry=mp.evaluate("""()=>{const box=s=>{const e=document.querySelector(s),r=e?.getBoundingClientRect();return e?{rect:r.toJSON(),clientHeight:e.clientHeight,scrollHeight:e.scrollHeight,scrollTop:e.scrollTop}:null};return {body:box('#note-body'),content:box('.document-content'),save:box('#save-note'),header:box('.workspace-heading'),overflow:document.documentElement.scrollWidth-innerWidth}}""")
      mp.locator('#save-note').click()
      expect(mp.locator('.save-label')).to_have_text('Saved')
      mp.reload(wait_until='networkidle')
      mp.locator('[data-note="'+str(matrix_new['id'])+'"]').click()
      if doubled:fonts.append(h25_double_text(mp,label+'-reopened'))
      expect(mp.locator('#note-body')).to_have_value(expected)
      expect(mp.locator('.save-label')).to_have_text('Saved')
      if width<=760:mp.get_by_role('button',name='Back to documents',exact=True).click()
      if doubled:fonts.append(h25_double_text(mp,label+'-backup-menu'))
      if not mp.locator('.demo-options').evaluate('(e)=>e.open'):mp.locator('.demo-options>summary').click()
      mp.screenshot(path=str(h25raw/(label+'-workspace-menu.png')))
      menu=mp.locator('.demo-options-panel').evaluate('(e)=>({rect:e.getBoundingClientRect().toJSON(),clientHeight:e.clientHeight,scrollHeight:e.scrollHeight})')
      assert menu['rect']['bottom']<=height+1,menu
      backup,path=get_backup(mp,'#export-workspace',label+'-workspace.json')
      current=backup['workspace']
      assert current['tickets']==matrix_original['tickets']
      assert current['noteOrder']==matrix_original['noteOrder']
      assert next(n for n in current['notes'] if n['id']==matrix_new['id'])['body']==expected
      assert [n for n in current['noteDrafts'] if n['id']!=matrix_new['id']]==[n for n in matrix_original['noteDrafts'] if n['id']!=matrix_new['id']]
      # The enlarged reply retains the original draft, exposes its native scroll,
      # and sends the complete authored value through the visible action.
      h25_scene(mp,'inbox')
      draft_ticket=next(t for t in matrix_original['tickets'] if t['draft'])
      mp.locator('[data-ticket="'+str(draft_ticket['id'])+'"]').click()
      if doubled:fonts.append(h25_double_text(mp,label+'-reply'))
      expect(mp.locator('#reply-text')).to_have_value(draft_ticket['draft'])
      reply_marker='\n\n本次視窗的完整回覆結尾：'+label+'。'
      expected_reply=draft_ticket['draft']+reply_marker
      mp.locator('#reply-text').focus();mp.locator('#reply-text').press('Control+End');mp.keyboard.insert_text(reply_marker)
      expect(mp.locator('#reply-text')).to_have_value(expected_reply)
      assert mp.locator('#toast').is_hidden()
      reply_geometry=mp.locator('#reply-text').evaluate('(e)=>({rect:e.getBoundingClientRect().toJSON(),clientHeight:e.clientHeight,scrollHeight:e.scrollHeight,scrollTop:e.scrollTop})')
      mp.screenshot(path=str(h25raw/(label+'-reply-last-input.png')))
      mp.locator('#send-reply').click()
      expect(mp.locator('#reply-text')).to_have_value('')
      assert expected_reply in mp.locator('.sent-message p').all_text_contents()
      entry={'viewport':{'width':width,'height':height},'doubled':doubled,'searchMatchedFullBody':True,'completeOriginalBodyRetained':True,'saveReloadNativeBackup':True,'nativeTicketsUnchanged':True,'otherUnsavedDraftPreserved':True,'completeReplySent':True,'fonts':fonts,'edit':edit_geometry,'reply':reply_geometry,'workspaceMenu':menu,'download':str(path.relative_to(repo))}
      h25_matrix.append(entry)
      (h25raw/(label+'-result.json')).write_text(json.dumps(entry,ensure_ascii=False,indent=2)+'\n')
      print('H25_MATRIX_PASS',label,flush=True)
    except Exception as exc:
      failure={'label':label,'error':str(exc)}
      matrix_failures.append(failure)
      mp.screenshot(path=str(h25raw/(label+'-failure.png')))
      (h25raw/(label+'-failure.txt')).write_text(str(exc))
      print('H25_MATRIX_FAIL',label,str(exc),flush=True)
    finally:mc.close()
(h25raw/'five-viewport-final-results.json').write_text(json.dumps({'createdAt':datetime.now(timezone.utc).isoformat(),'passed':len(h25_matrix),'cases':h25_matrix,'failures':matrix_failures},ensure_ascii=False,indent=2)+'\n')
print('H25_MATRIX_FINAL',len(h25_matrix),matrix_failures,flush=True)
