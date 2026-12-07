checkpoint('stage-transitions-and-undo',stages=['making','ready','collected'],restored='ready')
# Restore the original waiting state through the ordinary edit control.
open_identity();page.locator('#status').select_option('waiting');page.locator('#save-job').click();wait_saved();page.locator('.identity summary').click()
# Delete and restore one unchanged example.
page.locator('[data-id="sample-104"]').click();page.locator('#delete-job').click();page.locator('#confirm-action').click()
page.wait_for_function("!document.querySelector('[data-id=\"sample-104\"]')")
page.get_by_role('button',name='復原',exact=True).click();page.wait_for_selector('[data-id="sample-104"]')
focus_after_undo=page.evaluate("document.activeElement.outerHTML")
page.reload(wait_until='networkidle');assert page.locator('[data-id="sample-104"]').count()==1
checkpoint('delete-undo-reload',restored_once=True,focus_after_undo=focus_after_undo)
# Preserve an edited demonstration record during cleanup.
page.locator('[data-id="sample-101"]').click();page.locator('#title').fill('山霧之間｜客人改選鋁框');page.locator('[data-material="aluminum:standard"]').click();page.locator('#save-job').click();wait_saved()
page.locator('#data-open').click();page.locator('#remove-samples').click();page.locator('#confirm-action').click()
page.wait_for_function("document.querySelectorAll('.record').length===2")
assert page.locator('[data-id="'+job_id+'"]').count()==1 and page.locator('[data-id="sample-101"]').count()==1
page.get_by_role('button',name='復原',exact=True).click();page.wait_for_function("document.querySelectorAll('.record').length===7")
checkpoint('demo-cleanup-keeps-authored-work-and-undo',remaining_after_cleanup=2,restored_count=7)
# A second, unfinished intake with different original image geometry.
night_svg='''<svg xmlns="http://www.w3.org/2000/svg" width="900" height="1400" viewBox="0 0 900 1400"><rect width="900" height="1400" fill="#eae1d2"/><rect x="70" y="70" width="760" height="1260" fill="#243c50"/><circle cx="610" cy="330" r="110" fill="#ded1a2"/><path d="M70 1170 240 800 370 1070 540 720 830 1160V1330H70Z" fill="#71837a"/><path d="M70 1260 330 1070 600 1200 830 1120V1330H70Z" fill="#bd9470"/><g fill="#e5d9b9"><circle cx="210" cy="250" r="7"/><circle cx="380" cy="430" r="5"/><circle cx="150" cy="620" r="4"/><circle cx="720" cy="640" r="7"/><circle cx="430" cy="190" r="5"/></g><path d="M220 1060Q170 730 250 600Q340 830 220 1060M250 1070Q340 860 402 870Q375 1030 250 1070" fill="#142b38"/></svg>'''
(E/'original-night.svg').write_text(night_svg)
np=browser.new_page();np.set_viewport_size({'width':900,'height':1400});np.goto('data:text/html;base64,'+base64.b64encode(('<style>html,body{margin:0}</style>'+night_svg).encode()).decode());np.screenshot(path=str(E/'original-night.png'));np.close()
page.locator('#new-job').click();page.locator('#title').fill('雨後巷口：今晚的月色與旅人');page.locator('#customer').fill('周映如');page.locator('#width').fill('28.7');page.locator('#height').fill('35.8');page.locator('#due').fill('2026-12-28');page.locator('.notes summary').click();page.locator('#notes').fill('尚待客人補拍作品背面，先保留接件紀錄。\n原稿下緣簽名保留完整。')
page.locator('#photo-file').set_input_files(str(E/'original-night.png'));page.wait_for_function("document.querySelector('#photo-label').textContent==='original-night.png'")
page.wait_for_function("document.querySelector('#save-feedback').textContent.includes('草稿已保留')")
draft_id=page.url.split('#job=')[1];(E/'unfinished-job-id.txt').write_text(draft_id)
page.locator('[data-id="'+job_id+'"]').click()
archive=export_native('final-native-workspace.json')
assert len(archive['records'])==7 and len(archive['drafts'])==1
new_draft=next(x for x in archive['drafts'] if x['id']==draft_id)
assert base64.b64decode(new_draft['photo']['data'].split(',',1)[1])==(E/'original-night.png').read_bytes()
checkpoint('unfinished-intake-and-original-media-in-export',saved_records=7,drafts=1,draft_id=draft_id)
# Current quote and original media export must match the visible choice.
page.locator('[data-id="'+job_id+'"]').click()
with page.expect_download() as ev:page.locator('#quote-download').click()
ev.value.save_as(str(E/'final-customer-quote.html'))
assert 'NT$ 1,664' in (E/'final-customer-quote.html').read_text()
page.locator('#photo-preview').click();page.locator('#photo-actual').click();page.locator('#photo-fit').click()
with page.expect_download() as ev:page.locator('#photo-download').click()
ev.value.save_as(str(E/'final-original-download.png'))
assert (E/'final-original-download.png').read_bytes()==(E/'original-garden-corrected.png').read_bytes()
page.get_by_role('button',name='關閉原圖').click()
checkpoint('final-quote-and-original-file',quote_total=1664,original_bytes_equal=True)
export_native('final-native-workspace.json')
print('FINAL_FLOW_COMPLETE',len(test_results),'page_errors',page_errors)