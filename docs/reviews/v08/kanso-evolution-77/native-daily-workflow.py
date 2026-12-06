from playwright.async_api import expect
import json, zipfile, time
sunday='21a579d0-154f-4f78-938b-3694f0daef57'
reading='5ae1b972-38fa-4f81-83fb-e8bb716aa2c7'
by_id={n['id']:n for n in source_doc['notes']}
def inline_text(value):
 if isinstance(value,str):return value
 if isinstance(value,list):return ''.join(inline_text(x) for x in value)
 if isinstance(value,dict):return str(value.get('text','')) if 'text' in value else inline_text(value.get('content',[]))
 return ''
def native_text(note):
 return '\n\n'.join(inline_text(block.get('content',[])) for block in note['content']['blocks'])
native_ui=[]
for note in source_doc['notes']:
 await page.get_by_role('button',name='所有筆記',exact=True).click()
 await page.locator('.note-open[data-note-id="'+note['id']+'"]').click()
 await expect(page.get_by_role('textbox',name='筆記標題',exact=True)).to_have_value(note['title'])
 editor=page.get_by_role('textbox',name='筆記內容',exact=True)
 await expect(editor).to_have_text(native_text(note),use_inner_text=True)
 actual=await editor.inner_text()
 native_ui.append({'id':note['id'],'source_title':note['title'],'actual_title':await page.get_by_role('textbox',name='筆記標題',exact=True).input_value(),'source_full_body':native_text(note),'actual_full_body':actual,'complete_body_equal':actual==native_text(note)})
(EV/'native-input-all-four-ui.json').write_text(json.dumps(native_ui,ensure_ascii=False,indent=2))
assert all(n['complete_body_equal'] for n in native_ui)
await page.get_by_role('button',name='所有筆記',exact=True).click()
await page.locator('.note-open[data-note-id="'+sunday+'"]').click()
await expect(page.get_by_role('textbox',name='筆記標題',exact=True)).to_have_value(by_id[sunday]['title'])
editor=page.get_by_role('textbox',name='筆記內容',exact=True)
await expect(editor).to_have_text(native_text(by_id[sunday]),use_inner_text=True)
original_ui=await editor.inner_text()
paragraph=editor.locator('p').filter(has_text='第二版決策：')
original_paragraph=await paragraph.inner_text()
replacement=original_paragraph.replace('邀請十位鄰居','邀請十二位鄰居').replace('保留兩個臨時參加名額','保留三個臨時參加名額')
assert replacement!=original_paragraph
revised_ui=original_ui.replace(original_paragraph,replacement,1)
authored={'note_id':sunday,'original_full_body':original_ui,'original_paragraph':original_paragraph,'replacement_paragraph':replacement,'expected_full_body_after_revision':revised_ui,'offline_append':'離線現場補記：先把兩張借還指示貼在入口左右，再請美玲觀察第一位參與者是否需要口頭提醒。'}
(EV/'authored-changes-original-and-expected.json').write_text(json.dumps(authored,ensure_ascii=False,indent=2))
await page.evaluate("""()=>{window.e77SaveEvents=[];const el=document.querySelector('.save-status');const read=()=>window.e77SaveEvents.push({at:performance.now(),state:el.dataset.state,local:el.dataset.localState,sync:el.dataset.syncState,label:el.querySelector('button')?.getAttribute('aria-label')});new MutationObserver(read).observe(el,{attributes:true,childList:true,subtree:true});read()}""")
await paragraph.click(click_count=3)
await page.keyboard.insert_text(replacement)
await expect(editor).to_have_text(revised_ui,use_inner_text=True)
assert await editor.inner_text()==revised_ui
await page.keyboard.press('Control+z')
await expect(editor).to_have_text(original_ui,use_inner_text=True)
assert await editor.inner_text()==original_ui
await page.keyboard.press('Control+Shift+z')
await expect(editor).to_have_text(revised_ui,use_inner_text=True)
assert await editor.inner_text()==revised_ui
await expect(page.locator('.save-status')).to_have_attribute('data-state','saved')
(EV/'native-edit-save-events.json').write_text(json.dumps(await page.evaluate('window.e77SaveEvents'),ensure_ascii=False,indent=2))
await page.screenshot(path=str(EV/'native-middle-edit-redo.png'))
note1_url=page.url
await page.reload(wait_until='networkidle')
await expect(page.get_by_role('textbox',name='筆記標題',exact=True)).to_have_value(by_id[sunday]['title'])
editor=page.get_by_role('textbox',name='筆記內容',exact=True)
await expect(editor).to_have_text(revised_ui,use_inner_text=True)
assert await editor.inner_text()==revised_ui
(EV/'native-sunday-reopened.txt').write_text(await editor.inner_text())
await editor.get_by_role('link',name='資料頁',exact=True).click()
await expect(page.get_by_role('textbox',name='筆記標題',exact=True)).to_have_value(by_id[reading]['title'])
await expect(page.get_by_role('textbox',name='筆記內容',exact=True)).to_have_text(native_text(by_id[reading]),use_inner_text=True)
search_checks=[]
await page.get_by_role('button',name='所有筆記',exact=True).click()
deep_phrase='An ordinary interruption may reveal a confusing rule'
await page.get_by_role('textbox',name='搜尋筆記',exact=True).fill(deep_phrase)
await page.wait_for_timeout(650)
result=page.locator('.note-open[data-note-id="'+sunday+'"]')
await expect(result).to_contain_text(deep_phrase)
await result.click()
await expect(page.get_by_role('textbox',name='搜尋筆記',exact=True)).to_be_visible()
assert await page.get_by_role('textbox',name='搜尋筆記',exact=True).input_value()==deep_phrase
await page.screenshot(path=str(EV/'native-deep-phrase-retained.png'))
await page.get_by_role('textbox',name='搜尋筆記',exact=True).fill('分類籃')
await page.wait_for_timeout(650)
for ident in [sunday,reading,'6715a9bf-8f84-4379-9a8f-76df89f1328a','c39e8842-2d95-4f78-83db-89ef5069d84d']:
 result=page.locator('.note-open[data-note-id="'+ident+'"]')
 await result.click()
 await expect(page.get_by_role('textbox',name='筆記標題',exact=True)).to_have_value(by_id[ident]['title'])
 await expect(page.get_by_role('textbox',name='搜尋筆記',exact=True)).to_be_visible()
 query=await page.get_by_role('textbox',name='搜尋筆記',exact=True).input_value()
 assert query=='分類籃'
 row=result.locator('.note-row-copy')
 title=await row.locator('.note-row-title > span').inner_text()
 book=await row.locator('.note-row-meta > span').inner_text()
 expected_book=next(b['name'] for b in source_doc['notebooks'] if b['id']==by_id[ident]['notebook_id'])
 assert title==by_id[ident]['title'] and book==expected_book
 search_checks.append({'id':ident,'query':query,'full_title':title,'full_notebook':book,'full_excerpt':await row.locator('p').inner_text(),'geometry':await row.evaluate('e=>({copy:e.getBoundingClientRect().toJSON(),row:e.closest(".note-row").getBoundingClientRect().toJSON(),overflow:getComputedStyle(e.querySelector("p")).overflow})')})
(EV/'native-search-continuation.json').write_text(json.dumps({'deep_phrase':deep_phrase,'results':search_checks},ensure_ascii=False,indent=2))
await page.locator('.note-open[data-note-id="'+sunday+'"]').click()
await expect(page.get_by_role('textbox',name='筆記標題',exact=True)).to_have_value(by_id[sunday]['title'])
print({'all_original_bodies_exact':True,'middle_edit_undo_redo_exact':True,'reload_complete':True,'inline_link_followed':True,'deep_phrase_retained':True,'sequential_results':len(search_checks)})
