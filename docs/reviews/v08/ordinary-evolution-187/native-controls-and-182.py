import copy
restore_path=E/'native/after19-180-saved-plus-pending.json'
remove_id=after180_pending['clientReferences'][1]['id']
after180.locator('[data-client-reference="'+remove_id+'"]').click()
expect(after180.locator('#photo-title')).to_have_text(after180_pending['clientReferences'][1]['name'])
after180.locator('#save-photo').click()
expect(after180.locator('#photo-title')).to_have_text(after180_pending['clientReferences'][2]['name'])
screenshot(after180,'after19-180-native-remove-keeps-next-preview.jpg')
after180.locator('#close-photo').click()
removed=export_json(after180,'after19-180-after-native-remove.json')
expected_removed=copy.deepcopy(after180_pending)
expected_removed['clientReferences'].pop(1)
expected_removed['updatedAt']=removed['updatedAt']
assert removed==expected_removed,'Removal changes only selected original and updatedAt'
after180.reload(wait_until='networkidle')
removed_reload=export_json(after180,'after19-180-after-remove-reload.json')
assert removed_reload==removed
native_import(after180,restore_path)
after180.locator('#export-status button').click()
undone=export_json(after180,'after19-180-import-undo-restored-removal.json')
assert undone==removed,'Undo import restores entire previous object with media'
native_import(after180,restore_path)
restored=export_json(after180,'after19-180-controls-restored-full.json')
assert restored==after180_pending
assert (E/'native/after19-180-controls-restored-full.json').read_bytes()==restore_path.read_bytes()
save_json('native/after19-original-reference-controls.json',{'removedId':remove_id,'removedPosition':1,'remainingFullObjectExact':True,'reloadExact':True,'nativeImportUndoEntirePreviousObject':True,'restoreEntireNativeBytes':True,'restoreJson':str(restore_path.relative_to(R))})
after182_c,after182,after182_errors=open_blank('after19-182-qualified','refinement-19',original182)
enter_record(after182,expected182saved,'after19-182-qualified')
upload_images(after182,client_paths)
after182.locator('#save-draft').click()
expect(after182.locator('#save-status')).to_contain_text('已保存')
after182_saved=export_json(after182,'after19-182-first-save.json')
confirm_fields(after182_saved,expected182saved)
check_client_media(after182_saved,MEDIA,'after19-182-first-save')
after182.reload(wait_until='networkidle')
after182_reloaded=export_json(after182,'after19-182-first-reload.json')
assert after182_reloaded==after182_saved
assert (E/'native/after19-182-first-reload.json').read_bytes()==(E/'native/after19-182-first-save.json').read_bytes()
for field in ['purpose','notes','contact']:native_text(after182,field,expected182pending[field])
after182.keyboard.press('Tab')
after182_pending=export_json(after182,'after19-182-saved-plus-pending.json')
confirm_fields(after182_pending,expected182pending)
assert after182_pending['savedAt']==after182_saved['savedAt']
assert after182_pending['updatedAt']!=after182_saved['updatedAt']
assert after182_pending['clientReferences']==after182_saved['clientReferences']
check_client_media(after182_pending,MEDIA,'after19-182-pending')
export_delivery(after182,'after19-182-saved-plus-pending')
check_delivery('after19-182-saved-plus-pending',after182_pending,expected182pending,(E/'native/before18-182-saved-plus-pending.txt').read_text())
after182.reload(wait_until='networkidle')
after182_pending_reload=export_json(after182,'after19-182-pending-reload.json')
assert after182_pending_reload==after182_pending
assert (E/'native/after19-182-pending-reload.json').read_bytes()==(E/'native/after19-182-saved-plus-pending.json').read_bytes()
collect_portfolio(after182,'after19-182')
save_json('native/after19-182-complete-first-save-and-pending.json',{'originalSavedLengths':{k:len(expected182saved[k]) for k in ['purpose','notes','contact']},'originalPendingLengths':{k:len(expected182pending[k]) for k in ['purpose','notes','contact']},'allOriginalFieldsExact':True,'firstSaveReloadEntireNativeBytesEqual':True,'pendingReloadEntireNativeBytesEqual':True,'savedAtRetained':True,'all11OriginalBytesRetained':True,'all14OriginalPortfolioMetadataRetained':True,'all8PortfolioJpegOriginalBytesRetained':True,'pageErrors':after182_errors})
result={'referenceRemovalImportUndoFullObject':True,'full182SavedPending':True,'native11OriginalMedia':True,'all14MetadataAnd8JpegOriginals':True,'pageErrors':after182_errors}
