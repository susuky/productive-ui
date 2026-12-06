def read_clipboard49(page):
 return page.evaluate("""async()=>{const result=[];for(const item of await navigator.clipboard.read()){const values={};for(const type of item.types)values[type]=await(await item.getType(type)).text();result.push(values);}return result}""")
def external_paste49(context):
 external=context.new_page();external.set_content('<textarea aria-label="External plain text" style="width:90vw;height:80vh"></textarea>')
 external.get_by_role('textbox',name='External plain text').click();external.keyboard.press('Control+v');result=external.get_by_role('textbox',name='External plain text').input_value();external.close();return result
k49results={}
for name,page in k49pages.items():
 editor=page.get_by_role('textbox',name='筆記內容',exact=True)
 sourceText=editor.inner_text();sourceHTML=editor.inner_html()
 editor.click();page.keyboard.press('Control+Home');page.keyboard.press('Control+a')
 selected=page.evaluate('window.getSelection().toString()')
 page.keyboard.press('Control+c');sourceClipboard=read_clipboard49(page)
 copied=external_paste49(k49contexts[name]);page.bring_to_front()
 write_json(k49ev/(name+'-source-copy.json'),{'sourceText':sourceText,'sourceHTML':sourceHTML,'selected':selected,'clipboard':sourceClipboard,'externalText':copied})
 page.get_by_role('button',name='新增筆記',exact=True).click()
 page.get_by_role('textbox',name='筆記標題',exact=True).fill('完整富文字重播｜'+name)
 target=page.get_by_role('textbox',name='筆記內容',exact=True);target.click()
 empty={'html':target.inner_html(),'text':target.inner_text(),'selection':page.evaluate("(()=>{const s=window.getSelection();return {anchorNode:s.anchorNode?.nodeName,anchorOffset:s.anchorOffset,focusNode:s.focusNode?.nodeName,focusOffset:s.focusOffset}})()")}
 # Restore the exact OS clipboard captured from the source, then use real Ctrl+V.
 page.evaluate("""async items=>{await navigator.clipboard.write(items.map(values=>new ClipboardItem(Object.fromEntries(Object.entries(values).filter(([type])=>['text/plain','text/html'].includes(type)).map(([type,text])=>[type,new Blob([text],{type})])))))}""",sourceClipboard)
 page.keyboard.press('Control+v');page.wait_for_timeout(1000)
 pasted=target.inner_text();pastedHTML=target.inner_html();url=page.url
 page.screenshot(path=str(k49ev/(name+'-rich-paste.png')))
 page.reload(wait_until='networkidle');target=page.get_by_role('textbox',name='筆記內容',exact=True);target.wait_for(state='visible');page.wait_for_timeout(500)
 reloaded=target.inner_text()
 target.click();page.keyboard.press('Control+Home');page.keyboard.press('Control+a');page.keyboard.press('Control+c')
 roundtrip=external_paste49(k49contexts[name]);page.bring_to_front()
 k49results[name]={'sourceText':sourceText,'sourceSelected':selected,'sourceCopy':copied,'sourceClipboard':sourceClipboard,'emptyBefore':empty,'pastedText':pasted,'pastedHTML':pastedHTML,'reloadText':reloaded,'externalAfterPaste':roundtrip,'url':url,'leadingNewlines':len(pasted)-len(pasted.lstrip('\n')),'reloadEqual':pasted==reloaded}
 write_json(k49ev/(name+'-complete-rich-replay.json'),k49results[name])
 print('RICH_REPLAY',name,'source',len(sourceText),'selected',len(selected),'copy',len(copied),'pasted',len(pasted),'leading',k49results[name]['leadingNewlines'],'reload',pasted==reloaded,'external',len(roundtrip),flush=True)
write_json(k49ev/'rich-replay-summary.json',{name:{key:value for key,value in record.items() if key in ['url','leadingNewlines','reloadEqual']} for name,record in k49results.items()})
