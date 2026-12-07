p=pages_after['photography'];reset_view(p,ctx_after);close_overlays(p);p.goto(p.url.split('#')[0]+'#studio')
p.locator('#studio-filter').select_option('contacted');p.locator('[data-studio-entry="4c3dff12-ae86-4a85-8361-d87f2f4f0c8d"]').click()
p.locator('#followup-status').select_option('booked');p.locator('#followup-date').fill('2026-12-20')
p.locator('#save-followup').click()
assert p.locator('#studio-filter').input_value()=='all'
assert p.locator('#followup-status').input_value()=='booked'
event('owner-filter-save',selected='4c3dff12-ae86-4a85-8361-d87f2f4f0c8d',filter=p.locator('#studio-filter').input_value(),nextDate=p.locator('#followup-date').input_value())
before=photo_owner_export(p,'before-legacy-import');a=json.loads(before.read_text())
p.locator('#studio-transfer>summary').click()
choose(p,p.locator('#studio-import'),EV/'native/photography-input.json')
p.locator('#studio-confirm-import').click()
after=photo_owner_export(p,'after-legacy-import');b=json.loads(after.read_text())
assert len(b['inquiries'])==len(a['inquiries'])+1
assert b['inquiries'][:-1]==a['inquiries'] and b['drafts']==a['drafts']
assert b['inquiries'][-1]['inquiry']==json.loads((EV/'native/photography-input.json').read_text())
event('owner-legacy-single-import',before=len(a['inquiries']),after=len(b['inquiries']),existingExact=True,incomingExact=True)
p.locator('#studio-filter').select_option('all');p.locator('[data-studio-entry="4c3dff12-ae86-4a85-8361-d87f2f4f0c8d"]').click()
f=p.locator('#followup-notes');before=f.input_value()
p.evaluate("()=>{window.__setItem214=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='manri.studio.v1')throw new DOMException('214 observed storage failure','QuotaExceededError');return window.__setItem214.call(this,k,v)}}")
try:
 f.click();p.keyboard.press('Control+End');p.keyboard.type(' / retry after storage is available',delay=35);typed=f.input_value()
 p.locator('#save-followup').click();assert f.input_value()==typed
 fail=photo_owner_export(p,'write-failure-preserved');failed=json.loads(fail.read_text())
 assert failed['drafts']['4c3dff12-ae86-4a85-8361-d87f2f4f0c8d']['notes']==typed
 event('owner-write-failure',originalPreserved=typed.startswith(before),draftExportExact=True,error=p.locator('#studio-feedback').inner_text())
 shot(p,'photography-owner-write-failure')
finally:p.evaluate('()=>{Storage.prototype.setItem=window.__setItem214;delete window.__setItem214}')
p.locator('#save-followup').click();p.reload();p.locator('#studio-filter').select_option('all');p.locator('[data-studio-entry="4c3dff12-ae86-4a85-8361-d87f2f4f0c8d"]').click()
assert p.locator('#followup-notes').input_value()==typed
photo_owner_export(p,'write-retry-saved');export_native('photography','owner-final-visitor')
assert not compare_files('photography','input','owner-final-visitor','owner-full-workflow-visitor-isolation')
p=empty_pages['candidate-a'];fresh_source(p);reset_view(p,ctx_empty);shot(p,'selected-stillwork-empty-final-desktop')
p.locator('#inbox-start-form [name=subject]').fill('First conversation — opening day')
p.locator('#inbox-start-form [name=body]').fill('Keep the entrance clear.\nBring both original prints to the afternoon meeting.')
p.locator('#inbox-start-form [name=name]').fill('Lin')
p.locator('#inbox-start-form [name=email]').fill('lin214@example.org')
p.locator('#inbox-start-form button[type=submit]').click();p.reload()
assert 'First conversation — opening day' in p.inner_text('body')
event('stillwork-first-save-reload',subject='First conversation — opening day',visible=True)
original_pages=pages;pages={'stillwork':p};export_native('stillwork','first-use-saved');pages=original_pages
shot(p,'stillwork-first-conversation-saved')
