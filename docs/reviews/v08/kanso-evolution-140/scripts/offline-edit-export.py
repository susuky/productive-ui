assert page.evaluate('navigator.onLine') is False
assert not any(port_state()[str(p)] for p in range(24284,24288))
offline_old='每一個座位、每一個轉角、每一份值班表都要有明確理由。'
offline_new='每一個座位、每一個轉角、每一份值班表都要有明確理由，並為 22:55 末班車提早到站準備一張指向替代步行路線的紙本地圖。'
assert expected_main.count(offline_old)==1
expected_offline=expected_main.replace(offline_old,offline_new)
editor=page.get_by_role('textbox',name='筆記內容',exact=True)
editor.focus()
selected=editor.evaluate("""(e,text)=>{const w=document.createTreeWalker(e,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){const start=n.textContent.indexOf(text);if(start>=0){const r=document.createRange();r.setStart(n,start);r.setEnd(n,start+text.length);const s=getSelection();s.removeAllRanges();s.addRange(r);return s.toString();}}throw Error('Missing full sentence');}""",offline_old)
assert selected==offline_old
page.keyboard.insert_text(offline_new)
assert note_text()==expected_offline
(EV/'main-offline-edited-full.txt').write_text(note_text())
page.keyboard.press('Control+s')
page.wait_for_timeout(1600)
offline_save_status=page.locator('.save-status').inner_text()
page.reload(wait_until='domcontentloaded')
page.get_by_role('textbox',name='筆記內容',exact=True).wait_for()
page.wait_for_timeout(500)
assert note_text()==expected_offline
(EV/'main-offline-saved-reloaded-full.txt').write_text(note_text())
offline_proof={'old':offline_old,'new':offline_new,'selectedFullSentence':selected,'beforeChars':len(expected_main),'afterChars':len(expected_offline),'saveStatus':offline_save_status,'reloadedFullTextEqual':note_text()==expected_offline,'navigatorOnline':page.evaluate('navigator.onLine'),'ports':port_state()}
(EV/'offline-edit-proof.json').write_text(json.dumps(offline_proof,ensure_ascii=False,indent=2))
editor=page.get_by_role('textbox',name='筆記內容',exact=True)
editor.locator('.bn-block').last.scroll_into_view_if_needed()
page.evaluate('document.activeElement?.blur()')
snap('28-offline-edit-saved-reloaded')
native_export('candidate-offline-output')
page.keyboard.press('Escape')
compare_native(EV/'candidate-before-offline.zip',EV/'candidate-offline-output.zip','offline-edit-comparison')
emit(offline_proof)
