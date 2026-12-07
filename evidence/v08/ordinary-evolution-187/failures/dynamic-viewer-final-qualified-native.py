def qualified_native_corpus(record,saved_expected,pending_expected,prefix,initial_media):
    c,page,errors=open_blank(prefix,'refinement-19',record)
    blanks={k:page.locator('#'+k).input_value() for k in ['purpose','notes','contact','name']}
    assert not any(blanks.values()) and page.locator('[data-client-reference]').count()==0
    save_json('native/'+prefix+'-native-blank.json',{'fields':blanks,'clientReferences':0})
    enter_record(page,saved_expected,prefix)
    upload_images(page,client_paths[:initial_media])
    page.locator('#save-draft').click()
    expect(page.locator('#save-status')).to_contain_text('已保存')
    saved=export_json(page,prefix+'-first-save.json')
    confirm_fields(saved,saved_expected);check_client_media(saved,MEDIA[:initial_media],prefix+'-first-save')
    page.reload(wait_until='networkidle')
    reloaded=export_json(page,prefix+'-first-reload.json')
    assert reloaded==saved
    assert (E/'native'/(prefix+'-first-reload.json')).read_bytes()==(E/'native'/(prefix+'-first-save.json')).read_bytes()
    for field in ['purpose','notes','contact']:
        if saved_expected[field]!=pending_expected[field]:native_text(page,field,pending_expected[field])
    page.keyboard.press('Tab')
    if initial_media<len(MEDIA):upload_images(page,client_paths[initial_media:])
    pending=export_json(page,prefix+'-saved-plus-pending.json')
    confirm_fields(pending,pending_expected);check_client_media(pending,MEDIA,prefix+'-pending')
    assert pending['savedAt']==saved['savedAt'] and pending['updatedAt']!=saved['updatedAt']
    assert pending['clientReferences'][:initial_media]==saved['clientReferences']
    export_delivery(page,prefix+'-saved-plus-pending')
    old_prefix='before18-180' if '180' in prefix else 'before18-182'
    check_delivery(prefix+'-saved-plus-pending',pending,pending_expected,(E/'native'/(old_prefix+'-saved-plus-pending.txt')).read_text())
    page.reload(wait_until='networkidle')
    pending_reload=export_json(page,prefix+'-pending-reload.json')
    assert pending_reload==pending
    assert (E/'native'/(prefix+'-pending-reload.json')).read_bytes()==(E/'native'/(prefix+'-saved-plus-pending.json')).read_bytes()
    download_all_clients(page,pending,prefix)
    collect_portfolio(page,prefix)
    save_json('native/'+prefix+'-complete-native-proof.json',{'savedLengths':{k:len(saved_expected[k]) for k in ['purpose','notes','contact']},'pendingLengths':{k:len(pending_expected[k]) for k in ['purpose','notes','contact']},'firstSaveReloadEntireBytes':True,'savedPlusPendingReloadEntireBytes':True,'allOriginalFullStringsExact':True,'nativeOriginalImageCount':11,'nativeOriginalImageBytes':sum(v['size'] for v in MEDIA),'allOriginalDownloadsExact':True,'all14OriginalMetadataAnd8PortfolioOriginals':True,'pageErrors':errors})
    return c,page,pending
after180_c,after180,after180_pending=qualified_native_corpus(original180,original180,expected180pending,'after19-qualified-180',3)
after182_c,after182,after182_pending=qualified_native_corpus(original182,expected182saved,expected182pending,'after19-qualified-182',11)
after180.goto(URL+'refinement-19/#inquiry',wait_until='networkidle')
restore_path=E/'native/after19-qualified-180-saved-plus-pending.json'
remove_id=after180_pending['clientReferences'][1]['id']
after180.locator('[data-client-reference="'+remove_id+'"]').click()
after180.locator('#save-photo').click()
expect(after180.locator('#photo-title')).to_have_text(after180_pending['clientReferences'][2]['name'])
screenshot(after180,'after19-qualified-180-remove-next-preview.jpg')
after180.locator('#close-photo').click()
removed=export_json(after180,'after19-qualified-180-after-remove.json')
expected_removed=copy.deepcopy(after180_pending);expected_removed['clientReferences'].pop(1);expected_removed['updatedAt']=removed['updatedAt']
assert removed==expected_removed
after180.reload(wait_until='networkidle')
assert export_json(after180,'after19-qualified-180-after-remove-reload.json')==removed
native_import(after180,restore_path);after180.locator('#export-status button').click()
assert export_json(after180,'after19-qualified-180-import-undo.json')==removed
native_import(after180,restore_path)
assert export_json(after180,'after19-qualified-180-restored.json')==after180_pending
assert (E/'native/after19-qualified-180-restored.json').read_bytes()==restore_path.read_bytes()
save_json('native/after19-qualified-reference-controls.json',{'removedId':remove_id,'remainingCompleteObjectExact':True,'nativeImportUndoCompletePreviousObject':True,'restoredCompleteJsonBytes':True})
result={'qualifiedOriginal180And182FromBlank':True,'nativeWholeFieldUndoRedo':True,'firstSaveReload':True,'savedPlusPending':True,'all11OriginalBytesIdsOrderMetadata':True,'fullJsonTxtEml':True,'originalDownloadRemoveImportUndo':True,'pageErrors':[]}
