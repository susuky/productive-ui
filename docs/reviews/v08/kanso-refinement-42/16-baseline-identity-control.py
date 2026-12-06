baseline_edits={}
for name,note_id,offset,remove,input_text in [('middle','cdd9b60b-4421-45c3-a92a-ebd7500aded9',5,0,data['body']),('replacement','4ee86a20-fa7a-4e7f-9e26-c34d1cc6aac6',3,5,blank_input)]:
    baseline_edit.goto('http://127.0.0.1:21564/?note='+note_id);baseline_edit.wait_for_timeout(1000)
    before=read_editable(baseline_edit)
    links_before=baseline_edit.get_by_role('textbox',name='筆記內容',exact=True).locator('a').evaluate_all('(els)=>els.map(e=>({href:e.getAttribute("href"),text:e.textContent}))')
    first_inline=baseline_edit.locator('[data-node-type="blockContainer"] > .bn-block-content > .bn-inline-content').first
    first_inline.click();baseline_edit.keyboard.press('Home')
    for _ in range(offset):baseline_edit.keyboard.press('ArrowRight')
    for _ in range(remove):baseline_edit.keyboard.press('Shift+ArrowRight')
    selection=baseline_edit.evaluate('()=>{const s=getSelection();return {anchor:s.anchorNode?.textContent,anchorOffset:s.anchorOffset,focus:s.focusNode?.textContent,focusOffset:s.focusOffset,text:s.toString()}}')
    expected_selected=before['editableText'][offset:offset+remove]
    if selection['text']!=expected_selected:raise RuntimeError('Selection differs: '+json.dumps(selection,ensure_ascii=False))
    snap(baseline_edit,'baseline-identity-'+name+'-before-paste');watch_paste(baseline_edit)
    baseline_edit.evaluate('(text)=>navigator.clipboard.writeText(text)',input_text);baseline_edit.keyboard.press('Control+v');baseline_edit.wait_for_timeout(1000)
    after=read_editable(baseline_edit);event=baseline_edit.evaluate('window.__pasteEvidence')
    expected=before['editableText'][:offset]+input_text+before['editableText'][offset+remove:]
    links_after=baseline_edit.get_by_role('textbox',name='筆記內容',exact=True).locator('a').evaluate_all('(els)=>els.map(e=>({href:e.getAttribute("href"),text:e.textContent}))')
    result={'id':note_id,'before':before,'selected':selection,'removedText':expected_selected,'input':input_text,'expected':expected,'after':after,'paste':event,'equal':after['editableText']==expected,'existingBlockIdsPreserved':set(before['blockIds']).issubset(after['blockIds']),'linksBefore':links_before,'linksAfter':links_after,'existingLinksPreserved':all(link in links_after for link in links_before)}
    baseline_edits[name]=result
    (EV/('baseline-identity-'+name+'-full-comparison.json')).write_text(json.dumps(result,ensure_ascii=False,indent=2))
    snap(baseline_edit,'baseline-identity-'+name+'-after-paste')
    print('V2 EDIT',name,len(expected),len(after['editableText']),result['equal'],result['existingBlockIdsPreserved'],result['existingLinksPreserved'])
(EV/'baseline-identity-edit-cases.json').write_text(json.dumps(baseline_edits,ensure_ascii=False,indent=2))
export_workspace(baseline_edit,EV/'native/baseline-identity-after.zip')
