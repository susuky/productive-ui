pages=pages_after
for k,p in pages_after.items():fresh_source(p);reset_view(p,ctx_after);close_overlays(p)
p=pages_after['stillwork'];p.locator('button[data-scene="editor"]:visible').click();p.locator('[data-note="1"]').click()
before_count=p.locator('[data-open-image]').count();p.locator('[data-open-image]').last.click();p.locator('#note-original-remove').click()
assert p.locator('[data-open-image]').count()==before_count-1
if p.locator('#preview-note').inner_text().strip()=='Edit':p.locator('#preview-note').click()
p.locator('#undo-edit').click();assert p.locator('[data-open-image]').count()==before_count
p.locator('#save-note').click();file=export_native('stillwork','attachment-undo-saved')
actual=json.loads(file.read_text())['workspace']['notes'][1]['attachments'];expected=json.loads((EV/'native/stillwork-input.json').read_text())['workspace']['notes'][1]['attachments']
assert actual==expected;event('stillwork-original-remove-undo',count=before_count,fullAttachmentObjectsExact=True)
p=pages_after['morrow'];reset_view(p,ctx_after,1440,900,2);p.locator('#compare').click()
geometry=p.evaluate('opts=>{'+measure_source+';return measureWorkspace(opts)}',{'workspace':'#compare-options .quantity-option:nth-child(3)'})
(EV/'benchmarks/morrow-third-quantity-200.json').write_text(json.dumps(geometry,indent=2));shot(p,'morrow-three-quantities-200')
third=p.locator('#compare-options .quantity-option').nth(2);value=third.get_attribute('data-quantity');third.click();assert p.locator('#quantity').input_value()==value
p.locator('#save').click();p.reload();assert p.locator('#quantity').input_value()==value
p.locator('#quantity').click();p.keyboard.press('Control+a');p.keyboard.type('97');p.keyboard.press('Tab');p.locator('#save').click()
event('morrow-third-quantity-select-save-reload',value=value,fullFirstScreen=geometry['workspace']['fullyVisible'])
reset_view(p,ctx_after)
p=pages_after['frame'];reset_view(p,ctx_after,320,740);p.locator('#title').click()
event('frame-final-title-focus',value=p.locator('#title').input_value(),geometry=p.locator('#title').evaluate('(e)=>({height:e.clientHeight,scroll:e.scrollHeight,full:e.clientHeight>=e.scrollHeight})'))
shot(p,'frame-final-full-title-320');reset_view(p,ctx_after)
print('CHANGED_PATHS_NATIVE_COMPLETE')
