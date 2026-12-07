from decimal import Decimal,ROUND_HALF_UP
import json,base64
test_results=[]
page_errors=[]
page.on('pageerror',lambda ex:page_errors.append(str(ex)))
def checkpoint(name,**details):
 item={'name':name,'passed':True,**details};test_results.append(item);(E/'final-flow-results.json').write_text(json.dumps({'checks':test_results,'page_errors':page_errors},ensure_ascii=False,indent=2));print('PASS',name)
def wait_saved():page.wait_for_function("document.querySelector('#save-feedback')?.textContent==='已儲存在本機'")
def open_identity():
 if not page.locator('.identity').evaluate('(el)=>el.open'):page.locator('.identity summary').click()
def export_native(filename):
 if page.locator('#data-open').is_visible():page.locator('#data-open').click()
 else:page.locator('#back-list').click();page.locator('#data-open').click()
 with page.expect_download() as ev:page.locator('#export-workspace').click()
 ev.value.save_as(str(E/filename));page.get_by_role('button',name='關閉資料與設定').click()
 return json.loads((E/filename).read_text())
job_id=(E/'authored-job-id.txt').read_text()
page.set_viewport_size({'width':1440,'height':1000});page.goto('http://127.0.0.1:24440/studies/frame-studio/#job='+job_id,wait_until='networkidle');page.wait_for_selector('#title')
expected_prices={}
for frame,fr in [('wood',420),('aluminum',360)]:
 for glass,gr in [('standard',800),('low',1600)]:
  w=Decimal('45.5');h=Decimal('61.2');value=int((2*(w+h)/100*fr+w*h/10000*gr+450).quantize(Decimal('1'),rounding=ROUND_HALF_UP));expected_prices[frame+':'+glass]=value
  button=page.locator('[data-material="'+frame+':'+glass+'"]');assert str(value).replace(',','') in button.inner_text().replace(',','')
  button.click();assert page.locator('#total').inner_text().replace(',','')==str(value)
page.locator('[data-material="aluminum:low"]').click();page.locator('#save-job').click();wait_saved()
checkpoint('four-material-combinations',expected=expected_prices)
page.locator('#width').fill('40');page.locator('#height').fill('1.25');page.locator('[data-material="wood:standard"]').click()
assert page.locator('#total').inner_text()=='801'
with page.expect_download() as ev:page.locator('#quote-download').click()
ev.value.save_as(str(E/'round-half-up-quote.html'))
assert 'NT$ 801' in (E/'round-half-up-quote.html').read_text()
checkpoint('round-final-total-and-immediate-export',exact_total='800.5',rounded_total=801)
page.locator('#width').fill('0');page.locator('#save-job').click()
assert page.locator('#form-error').is_visible();assert page.locator('#quote-download').is_disabled()
assert page.locator('#width').input_value()=='0'
checkpoint('invalid-dimension-retained',message=page.locator('#form-error').inner_text())
page.locator('#width').fill('45.5');page.locator('#height').fill('61.2');page.locator('[data-material="aluminum:low"]').click();page.locator('#save-job').click();wait_saved()
base_notes=page.locator('#notes').input_value()
page.locator('#notes').focus();page.locator('#notes').press('Control+End');addition=' ［取件前再次確認掛繩方向］'
page.locator('#notes').type(addition,delay=25)
typed=page.locator('#notes').input_value();assert typed==base_notes+addition
page.locator('#notes').press('Control+z');undone=page.locator('#notes').input_value()
page.locator('#notes').press('Control+y');redone=page.locator('#notes').input_value()
(E/'native-undo-observation.json').write_text(json.dumps({'baseline':base_notes,'typed':typed,'after_undo':undone,'after_redo':redone},ensure_ascii=False,indent=2))
assert undone==base_notes and redone==typed
checkpoint('native-textarea-undo-redo',full_text_equal=True)
page.locator('#notes').fill(base_notes);page.locator('#save-job').click();wait_saved()
pending_note=base_notes+'\n待確認草稿：鋁框樣本 A12，客人週三回覆。'
page.locator('#notes').fill(pending_note);page.wait_for_function("document.querySelector('#save-feedback').textContent.includes('草稿已保留')")
page.locator('#search').fill('完全無此作品-xyz');assert page.locator('.empty-list').is_visible();assert page.locator('#title').count()==0
page.locator('#search').fill('');assert page.locator('#notes').input_value()==pending_note
page.reload(wait_until='networkidle');page.wait_for_selector('#notes');assert page.locator('#notes').input_value()==pending_note
page.locator('#save-job').click();wait_saved()
checkpoint('draft-search-empty-return-and-reload',exact_text_retained=True)
open_identity()
old_phone=page.locator('#phone').input_value()
page.evaluate("window.originalPut=IDBObjectStore.prototype.put;IDBObjectStore.prototype.put=function(){if(this.name==='jobs'||this.name==='drafts')throw new DOMException('Deliberate test storage full','QuotaExceededError');return window.originalPut.apply(this,arguments)}")
page.locator('#phone').fill(old_phone+'（週三下午聯絡）');page.wait_for_function("document.querySelector('#save-feedback').textContent.includes('草稿未儲存')")
page.locator('#save-job').click();page.wait_for_function("document.querySelector('#save-feedback').textContent.includes('儲存失敗')")
page.screenshot(path=str(E/'storage-failure-desktop.jpg'),quality=90,animations='disabled')
failed=export_native('failed-write-native.json')
saved_r=next(x for x in failed['records'] if x['id']==job_id);draft_r=next(x for x in failed['drafts'] if x['id']==job_id)
assert saved_r['phone']==old_phone and draft_r['phone']==old_phone+'（週三下午聯絡）'
page.evaluate('IDBObjectStore.prototype.put=window.originalPut')
page.locator('#save-job').click();wait_saved();page.reload(wait_until='networkidle');page.wait_for_selector('#title');open_identity()
assert page.locator('#phone').input_value()==old_phone+'（週三下午聯絡）'
checkpoint('failed-write-retains-input-and-retries',committed_record_unchanged_on_failure=True,export_retained_draft=True,reload_after_retry=True)
page.locator('.identity summary').click()
# Complete the four stages through the actual stage control, then undo the final transition.
for wanted in ['making','ready','collected']:
 page.locator('#next-stage').click();page.wait_for_function("(wanted)=>document.querySelector('#status').value===wanted",arg=wanted)
 assert page.locator('[data-id="'+job_id+'"] .badge').inner_text()=={'making':'製作中','ready':'可取件','collected':'已取件'}[wanted]
page.get_by_role('button',name='復原',exact=True).click();assert page.locator('#status').input_value()=='ready'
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
page.get_by_role('button',name='復原',exact=True).click();assert page.locator('.record').count()==7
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
