import json,time
results=[]
errors=[]
page.on('pageerror',lambda e:errors.append(str(e)))
def snap(name):
 page.screenshot(path=str(out/(name+'.png')))
def observe(name,**kw):
 results.append({'check':name,**kw}); (out/'first-observations.json').write_text(json.dumps({'results':results,'pageErrors':errors},indent=2,ensure_ascii=False))
def primary(p):
 p.locator('#quantity').fill('300');p.locator('#format').select_option('A5');p.locator('#paper').select_option('oat100')
 p.locator('#ink1').select_option('Cobalt');p.locator('#ink2').select_option('Orange');p.locator('#sides').select_option('2');p.locator('#trim').check();p.locator('#due').fill('2026-12-18')
primary(page)
assert page.locator('#total').inner_text()=='$95.00'
snap('first-primary-pending')
page.locator('#save').click()
page.reload();page.wait_for_function("document.querySelector('#quantity').value==='300'")
saved=json.loads(page.evaluate("localStorage.getItem('morrow-press-v1')"))
observe('primary-save-reload',quantity=page.locator('#quantity').input_value(),total=page.locator('#total').inner_text(),job=saved['jobs'][0])
snap('first-primary-saved')
page.locator('#quantity').fill('420')
assert page.locator('#total').inner_text()=='$110.60'
page.locator('[data-job="MP-1041"]').click()
page.locator('[data-job="MP-1042"]').click()
page.reload();page.wait_for_function("document.querySelector('#quantity').value==='420'")
observe('pending-navigation-reload',quantity=page.locator('#quantity').input_value(),total=page.locator('#total').inner_text(),status=page.locator('#save-message').inner_text(),savedQuantity=json.loads(page.evaluate("localStorage.getItem('morrow-press-v1')"))['jobs'][0]['quantity'])
snap('first-pending-recovered')
page.locator('#discard').click()
assert page.locator('#quantity').input_value()=='300'
observe('discard',quantity=page.locator('#quantity').input_value(),total=page.locator('#total').inner_text())
# Complete original long input stays outside the app and is compared after save.
authored={'title':'River Notes — winter route notes, accessible riverbank stops, and the final bridge return｜河畔冬季散步筆記','notes':'Start at the east gate, beside the low stone wall. Eleanor will bring the large-print bird cards and two spare pencils.\n\nCheck the boardwalk after rain; use the upper path if the lower boards are slippery. Keep the group together at the bridge. The quiet stop is just past the willow, with space for two wheelchairs beside the bench.\n\n最後一站在河邊的長椅。請保留這一段完整文字、標點，以及段落空行。 Contact June before changing the collection time.'}
(out/'authored-input.json').write_text(json.dumps(authored,ensure_ascii=False,indent=2))
page.locator('[data-job="MP-1039"]').click();page.locator('#edit-details').click()
page.locator('#details-form [name="title"]').fill(authored['title']);page.get_by_role('button',name='Apply details').click()
page.locator('#notes').fill(authored['notes']);page.locator('#save').click();page.reload();page.wait_for_function("document.querySelector('#notes').value.includes('最後')")
actual=json.loads(page.evaluate("localStorage.getItem('morrow-press-v1')"))['jobs'][3]
observe('full-authored-content',titleEqual=actual['title']==authored['title'],notesEqual=actual['notes']==authored['notes'],title=actual['title'],notes=actual['notes'])
page.locator('[data-job="MP-1042"]').click()
# Native download.
page.locator('#workspace-menu summary').click()
with page.expect_download() as download_info: page.locator('#export').click()
download=download_info.value; export_path=out/'first-native-workspace.json'; download.save_as(export_path)
exported=json.loads(export_path.read_text());observe('native-export',filename=download.suggested_filename,jobs=len(exported['jobs']),artworks=len(exported['artworks']),fullStateEqual=exported==json.loads(page.evaluate("localStorage.getItem('morrow-press-v1')")))
fresh=browser.new_context(viewport={'width':1440,'height':1000},service_workers='block');fresh_page=fresh.new_page()
fresh_page.goto('http://127.0.0.1:24384/first/');fresh_page.wait_for_function("document.querySelector('#quantity').value==='180'")
fresh_page.locator('#workspace-menu summary').click()
with fresh_page.expect_file_chooser() as chooser: fresh_page.locator('#import').click()
chooser.value.set_files(str(export_path));fresh_page.get_by_role('button',name='Import jobs',exact=True).click()
assert fresh_page.locator('#quantity').input_value()=='300'
imported=json.loads(fresh_page.evaluate("localStorage.getItem('morrow-press-v1')"))
observe('native-import-fresh-profile',fullStateEqual=imported==exported,jobs=len(imported['jobs']),artworkBytesEqual=imported['artworks']==exported['artworks'])
fresh_page.screenshot(path=str(out/'first-native-imported.png'));fresh.close()
# Real rejected storage write: preserve baseline and pending edit, then retry.
page.evaluate("window.originalSetItem=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='morrow-press-v1')throw new DOMException('Disk quota','QuotaExceededError');return window.originalSetItem.call(this,k,v)}")
page.locator('#quantity').fill('444');page.locator('#save').click()
failure=json.loads(page.evaluate("localStorage.getItem('morrow-press-v1')"))
observe('failed-write',message=page.locator('#save-message').inner_text(),savedQuantity=failure['jobs'][0]['quantity'],pendingVisible=page.locator('#quantity').input_value())
snap('first-storage-failure')
page.evaluate("Storage.prototype.setItem=window.originalSetItem")
page.locator('#quantity').fill('300');page.locator('#save').click()
# Keyboard: native modal Escape returns to its opener; save via submit shortcut.
page.locator('#edit-details').focus();page.keyboard.press('Enter');assert page.locator('#details-dialog').is_visible();page.keyboard.press('Escape')
observe('keyboard-dialog-return',focused=page.evaluate('document.activeElement.id'))
page.locator('#quantity').focus();page.keyboard.press('Control+a');page.keyboard.type('320');page.keyboard.press('Control+s')
observe('keyboard-save',quantity=json.loads(page.evaluate("localStorage.getItem('morrow-press-v1')"))['jobs'][0]['quantity'],focus=page.evaluate('document.activeElement.id'))
page.locator('#quantity').fill('300');page.locator('#save').click()
# Phone: full native controls, artwork, menu.
page.set_viewport_size({'width':390,'height':844});page.reload();page.wait_for_function("document.querySelector('#quantity').value==='300'")
snap('first-phone-saved')
page.locator('#open-art').click();snap('first-phone-art');page.get_by_role('button',name='Close artwork',exact=True).click()
page.locator('#back').click();snap('first-phone-jobs');page.locator('[data-job="MP-1042"]').click()
page.locator('#quantity').fill('301');page.locator('#save').click();page.reload();page.wait_for_function("document.querySelector('#quantity').value==='301'")
observe('phone-save-reload',quantity=page.locator('#quantity').input_value(),overflow=page.evaluate('document.documentElement.scrollWidth>innerWidth'))
page.locator('#quantity').fill('300');page.locator('#save').click()
page.set_viewport_size({'width':320,'height':568});page.locator('#workspace-menu summary').click();snap('first-narrow-menu')
observe('narrow-menu',overflow=page.evaluate('document.documentElement.scrollWidth>innerWidth'),exportBounds=page.locator('#export').bounding_box())
page.keyboard.press('Escape');page.locator('#quantity').fill('302');page.locator('#save').click();page.reload();page.wait_for_function("document.querySelector('#quantity').value==='302'")
observe('narrow-save-reload',quantity=page.locator('#quantity').input_value())
page.locator('#quantity').fill('300');page.locator('#save').click()
print(json.dumps({'results':results,'pageErrors':errors},indent=2,ensure_ascii=False))
