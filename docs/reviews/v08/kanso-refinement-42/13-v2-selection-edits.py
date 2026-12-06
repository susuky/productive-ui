v2_edits={}
for name,note_id,offset,remove,input_text in [('middle','cdd9b60b-4421-45c3-a92a-ebd7500aded9',5,0,data['body']),('replacement','4ee86a20-fa7a-4e7f-9e26-c34d1cc6aac6',3,5,blank_input)]:
    vp.goto('http://127.0.0.1:21562/?note='+note_id);vp.wait_for_timeout(1000)
    before=read_editable(vp)
    links_before=vp.get_by_role('textbox',name='筆記內容',exact=True).locator('a').evaluate_all('(els)=>els.map(e=>({href:e.getAttribute("href"),text:e.textContent}))')
    first_inline=vp.locator('[data-node-type="blockContainer"] > .bn-block-content > .bn-inline-content').first
    first_inline.click();vp.keyboard.press('Home')
    for _ in range(offset):vp.keyboard.press('ArrowRight')
    for _ in range(remove):vp.keyboard.press('Shift+ArrowRight')
    selection=vp.evaluate('()=>{const s=getSelection();return {anchor:s.anchorNode?.textContent,anchorOffset:s.anchorOffset,focus:s.focusNode?.textContent,focusOffset:s.focusOffset,text:s.toString()}}')
    expected_selected=before['editableText'][offset:offset+remove]
    if selection['text']!=expected_selected:raise RuntimeError('Selection differs: '+json.dumps(selection,ensure_ascii=False))
    snap(vp,'v2-'+name+'-before-paste');watch_paste(vp)
    vp.evaluate('(text)=>navigator.clipboard.writeText(text)',input_text);vp.keyboard.press('Control+v');vp.wait_for_timeout(1000)
    after=read_editable(vp);event=vp.evaluate('window.__pasteEvidence')
    expected=before['editableText'][:offset]+input_text+before['editableText'][offset+remove:]
    links_after=vp.get_by_role('textbox',name='筆記內容',exact=True).locator('a').evaluate_all('(els)=>els.map(e=>({href:e.getAttribute("href"),text:e.textContent}))')
    result={'id':note_id,'before':before,'selected':selection,'removedText':expected_selected,'input':input_text,'expected':expected,'after':after,'paste':event,'equal':after['editableText']==expected,'existingBlockIdsPreserved':set(before['blockIds']).issubset(after['blockIds']),'linksBefore':links_before,'linksAfter':links_after,'existingLinksPreserved':all(link in links_after for link in links_before)}
    v2_edits[name]=result
    (EV/('v2-'+name+'-full-comparison.json')).write_text(json.dumps(result,ensure_ascii=False,indent=2))
    snap(vp,'v2-'+name+'-after-paste')
    print('V2 EDIT',name,len(expected),len(after['editableText']),result['equal'],result['existingBlockIdsPreserved'],result['existingLinksPreserved'])
(EV/'v2-edit-cases.json').write_text(json.dumps(v2_edits,ensure_ascii=False,indent=2))
export_workspace(vp,EV/'native/v2-before-import.zip')
