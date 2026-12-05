from playwright.sync_api import expect
page=h25_contexts['after']['page']
ctx=h25_contexts['after']['context']
home_input=json.loads((repo/'docs/reviews/v08/ordinary-cold-23/authored-inputs.json').read_text())['home']
downloads=[]
def get_backup(p,button,name):
    if button=='#export-workspace':
        if not p.locator('.demo-options').evaluate('(e)=>e.open'):p.locator('.demo-options>summary').click()
    else:
        if not p.locator('.notes-data-menu').evaluate('(e)=>e.open'):p.locator('.notes-data-menu>summary').click()
    with p.expect_download() as pending:p.locator(button).click()
    d=pending.value;destination=h25raw/name;d.save_as(str(destination))
    downloads.append({'savedAs':str(destination.relative_to(repo)),'suggestedFilename':d.suggested_filename,'bytes':destination.stat().st_size})
    return json.loads(destination.read_text()),destination
def import_whole(p,file,confirm=True):
    if not p.locator('.demo-options').evaluate('(e)=>e.open'):p.locator('.demo-options>summary').click()
    with p.expect_file_chooser() as pending:p.locator('#import-workspace').click()
    pending.value.set_files(str(file))
    expect(p.locator('#notes-import-title')).to_have_text('Import workspace?')
    if confirm:p.locator('#confirm-notes-import').click()
    else:p.get_by_role('button',name='Cancel',exact=True).click()
    p.locator('#notes-import-dialog').wait_for(state='hidden')
def current_storage(p):return p.evaluate("JSON.parse(localStorage.getItem('productive-ui-demo-v1'))")
page.locator('#send-reply').click()
expect(page.locator('#reply-text')).to_have_value('')
sent=current_storage(page)
reply_ticket=next(t for t in sent['tickets'] if home_input['reply'] in t['replies'])
page.locator('#archive-ticket').click()
second_draft=home_input['reply']+'\n\n尚未送出的下一步：週四 14:30 核對三段錄音與完整署名。'
page.locator('#reply-text').fill(second_draft)
page.locator('button[data-scene="editor"]:visible').first.click()
page.locator('.note-row').filter(has_text=home_input['title']).first.click()
original_body=page.locator('#note-body').input_value()
existing_title=page.locator('#note-title').input_value()
existing_tail='\n\n尚未儲存的現場補記：潮水在 16:42 退去，請保留東側碼頭錄音的最後一句。'
page.locator('#note-body').focus();page.locator('#note-body').press('Control+End');page.keyboard.insert_text(existing_tail)
expect(page.locator('#note-body')).to_have_value(original_body+existing_tail)
page.locator('#new-note').click()
new_title='冬季場記｜尚未儲存的分鏡索引'
new_body='第一段先記下冬季河岸的光線。清晨六點四十分，東側碼頭的雲層還沒散去，三位夥伴輪流錄下船鳴與風聲。\n\n第二段整理原始錄音和場景卡，保留完整人名、原始時間與素材順序。No shortened endings: the last sentence belongs to the record.\n\n最後一段交代週四的分工：上午剪輯，下午核對字幕，傍晚由全組確認聲音與畫面。此草稿尚未按下儲存。'
page.locator('#note-title').fill(new_title);page.locator('#note-body').fill(new_body)
expect(page.locator('.save-label')).to_have_text('Save')
whole,whole_file=get_backup(page,'#export-workspace','workspace-original-download.json')
flat,flat_file=get_backup(page,'#export-notes','notes-legacy-download.json')
w=whole['workspace']
assert whole['app']=='stillwork-workspace' and whole['version']==1
assert w==current_storage(page)
assert next(t for t in w['tickets'] if t['id']==reply_ticket['id'])['status']=='archived'
assert next(t for t in w['tickets'] if t['id']==reply_ticket['id'])['replies'][-1]==home_input['reply']
draft_ticket=next(t for t in w['tickets'] if t['draft']==second_draft)
existing=next(n for n in w['notes'] if n['title']==existing_title)
assert existing['body']==original_body
assert next(n for n in w['noteDrafts'] if n['id']==existing['id'])['body']==original_body+existing_tail
new_note=next(n for n in w['noteDrafts'] if n['title']==new_title)
assert new_note['body']==new_body and all(n['id']!=new_note['id'] for n in w['notes'])
assert next(n for n in flat['notes'] if n['id']==existing['id'])['body']==original_body+existing_tail
page.screenshot(path=str(h25raw/'whole-backup-authored-draft.png'))
fresh_ctx=pui_browser.new_context(viewport={'width':1440,'height':900},accept_downloads=True)
fresh_page=fresh_ctx.new_page()
h25_contexts['roundtrip']={'context':fresh_ctx,'page':fresh_page,'origin':'http://127.0.0.1:5840'}
fresh_page.goto('http://127.0.0.1:5840/demo/?scene=inbox&mode=after',wait_until='networkidle')
fresh_page.locator('#reply-text').fill('匯入前的暫存訊息：取消匯入後必須完整保留。')
before_cancel=current_storage(fresh_page)
import_whole(fresh_page,whole_file,False)
assert current_storage(fresh_page)==before_cancel
expect(fresh_page.locator('#reply-text')).to_have_value('匯入前的暫存訊息：取消匯入後必須完整保留。')
import_whole(fresh_page,whole_file)
assert current_storage(fresh_page)==w
roundtrip,roundtrip_file=get_backup(fresh_page,'#export-workspace','workspace-fresh-context-download.json')
assert roundtrip['workspace']==w
fresh_page.locator('#inbox-filter').select_option('archived')
fresh_page.locator('[data-ticket="'+str(reply_ticket['id'])+'"]').click()
assert home_input['reply'] in fresh_page.locator('.sent-message p').all_text_contents()
fresh_page.screenshot(path=str(h25raw/'fresh-archived-reply.png'))
fresh_page.locator('#inbox-filter').select_option('active')
fresh_page.locator('[data-ticket="'+str(draft_ticket['id'])+'"]').click()
expect(fresh_page.locator('#reply-text')).to_have_value(second_draft)
fresh_page.locator('button[data-scene="editor"]:visible').first.click()
fresh_page.locator('[data-note="'+str(new_note['id'])+'"]').click()
expect(fresh_page.locator('#note-title')).to_have_value(new_title)
expect(fresh_page.locator('#note-body')).to_have_value(new_body)
expect(fresh_page.locator('.save-label')).to_have_text('Save')
fresh_page.reload(wait_until='networkidle')
expect(fresh_page.locator('#note-title')).to_have_value(new_title)
expect(fresh_page.locator('#note-body')).to_have_value(new_body)
expect(fresh_page.locator('.save-label')).to_have_text('Save')
fresh_page.locator('[data-note="'+str(existing['id'])+'"]').click()
expect(fresh_page.locator('#note-body')).to_have_value(original_body+existing_tail)
fresh_page.locator('#undo-edit').click()
expect(fresh_page.locator('#note-title')).to_have_value(existing_title)
expect(fresh_page.locator('#note-body')).to_have_value(original_body)
expect(fresh_page.locator('.save-label')).to_have_text('Saved')
fresh_page.locator('[data-note="'+str(new_note['id'])+'"]').click()
fresh_page.wait_for_function('!!navigator.serviceWorker.controller')
fresh_ctx.set_offline(True)
fresh_page.reload(wait_until='domcontentloaded')
expect(fresh_page.locator('#note-body')).to_have_value(new_body)
offline_tail='\n\n離線補記：今晚 20:15 確認所有錄音原檔都能重新打開。'
fresh_page.locator('#note-body').focus();fresh_page.locator('#note-body').press('Control+End');fresh_page.keyboard.insert_text(offline_tail)
fresh_page.reload(wait_until='domcontentloaded')
expect(fresh_page.locator('#note-body')).to_have_value(new_body+offline_tail)
fresh_page.locator('#save-note').click()
expect(fresh_page.locator('.save-label')).to_have_text('Saved')
offline_backup,offline_file=get_backup(fresh_page,'#export-workspace','workspace-offline-download.json')
fresh_ctx.set_offline(False)
fresh_page.reload(wait_until='networkidle')
expect(fresh_page.locator('#note-body')).to_have_value(new_body+offline_tail)
expect(fresh_page.locator('.save-label')).to_have_text('Saved')
# The legacy notes import changes notes only; the inbox state survives.
inbox_before=current_storage(fresh_page)['tickets']
if not fresh_page.locator('.notes-data-menu').evaluate('(e)=>e.open'):fresh_page.locator('.notes-data-menu>summary').click()
with fresh_page.expect_file_chooser() as chosen:fresh_page.locator('#import-notes').click()
chosen.value.set_files(str(flat_file))
expect(fresh_page.locator('#notes-import-title')).to_have_text('Import notes?')
fresh_page.locator('#confirm-notes-import').click()
fresh_page.locator('#notes-import-dialog').wait_for(state='hidden')
assert current_storage(fresh_page)['tickets']==inbox_before
legacy_again,legacy_again_file=get_backup(fresh_page,'#export-notes','notes-legacy-fresh-download.json')
assert legacy_again['notes']==flat['notes']
result={'createdAt':datetime.now(timezone.utc).isoformat(),'wholeWorkspaceExact':roundtrip['workspace']==w,'notesLegacyExact':legacy_again['notes']==flat['notes'],'cancelKeptAuthoredDraft':True,'archivedTicketId':reply_ticket['id'],'replyDraftTicketId':draft_ticket['id'],'existingUnsavedNoteId':existing['id'],'newUnsavedNoteId':new_note['id'],'savedBaselinePreserved':True,'newDraftPreservedAcrossImportAndReload':True,'existingDraftUndoRestoredSavedBaseline':True,'offlineWriteReloadSaveAndDownload':True,'legacyImportPreservedInbox':True,'downloads':downloads,'originalInput':home_input,'newInput':{'title':new_title,'body':new_body,'existingTail':existing_tail,'replyDraft':second_draft,'offlineTail':offline_tail}}
(h25raw/'workspace-backup-results.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print('HOME25_BACKUP',json.dumps({k:v for k,v in result.items() if k not in ['originalInput','newInput']},ensure_ascii=False))
