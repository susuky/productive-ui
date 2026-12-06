vp=new('v2-native-paste','http://127.0.0.1:21562')
vp.context.grant_permissions(['clipboard-read','clipboard-write'])
def read_editable(page):
    return page.get_by_role('textbox',name='筆記內容',exact=True).evaluate("""el=>{
      const read=node=>{
        if(node.nodeType===Node.TEXT_NODE)return node.textContent;
        if(node instanceof HTMLElement&&node.tagName==='BR')return node.classList.contains('ProseMirror-trailingBreak')?'':'\\n';
        return [...node.childNodes].map(read).join('');
      };
      const blocks=[...el.querySelectorAll('[data-node-type="blockContainer"] > .bn-block-content > .bn-inline-content')];
      return {rawInnerText:el.innerText,editableText:blocks.map(read).join('\\n\\n'),html:el.innerHTML,blockIds:[...el.querySelectorAll('[data-node-type="blockContainer"]')].map(x=>x.getAttribute('data-id'))};
    }""")
def copy_editor(page):
    page.get_by_role('textbox',name='筆記內容',exact=True).click();page.keyboard.press('Control+Home');page.keyboard.press('Control+a');page.keyboard.press('Control+c');page.wait_for_timeout(200)
    return page.evaluate("""async()=>{const results=[];for(const item of await navigator.clipboard.read()){const values={};for(const type of item.types)values[type]=await(await item.getType(type)).text();results.push({types:item.types,values});}return results}""")
v2_cases={}
for name,text in [('original',data['body']),('blank',blank_input),('empty-paragraph',final_notes['literal-empty-paragraph']['input'])]:
    new_note(vp,'原生貼上 v2｜'+name);watch_paste(vp)
    vp.evaluate('(text)=>navigator.clipboard.writeText(text)',text);vp.keyboard.press('Control+v');vp.wait_for_timeout(1000)
    reading=read_editable(vp);snap(vp,'v2-'+name+'-after-paste')
    pasted=vp.evaluate('window.__pasteCapture')
    copied=copy_editor(vp)
    plain=next((item['values']['text/plain'] for item in copied if 'text/plain' in item['values']),None)
    result={'url':vp.url,'input':text,'paste':pasted,'editor':reading,'copyClipboard':copied,'copyPlain':plain,'editableTextEqual':reading['editableText']==text,'rawInnerTextEqual':reading['rawInnerText']==text,'copyPlainEqual':plain==text}
    v2_cases[name]=result
    (EV/('v2-'+name+'-full-comparison.json')).write_text(json.dumps(result,ensure_ascii=False,indent=2))
    print('V2',name,len(text),len(reading['editableText']),len(reading['rawInnerText']),len(plain or ''),result['editableTextEqual'],result['copyPlainEqual'])
(EV/'v2-paste-cases.json').write_text(json.dumps(v2_cases,ensure_ascii=False,indent=2))
export_workspace(vp,EV/'native/v2-edit-before.zip')
