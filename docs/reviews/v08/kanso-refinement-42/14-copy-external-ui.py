external=vp.context.new_page()
external.set_viewport_size({'width':1000,'height':800})
external.set_content('<!doctype html><html lang="en"><meta charset="utf-8"><title>External plain-text clipboard target</title><style>body{font:16px system-ui;margin:24px}textarea{box-sizing:border-box;width:100%;height:680px;font:16px/1.6 monospace;padding:12px}</style><label for="target">External plain text</label><textarea id="target" aria-label="External plain text"></textarea></html>')
snap(external,'copy-external-empty')
def copy_to_external(page,name,expected,select_all=True):
    if select_all:
        page.get_by_role('textbox',name='筆記內容',exact=True).click();page.keyboard.press('Control+Home');page.keyboard.press('Control+a')
    selected=page.evaluate('()=>{const s=getSelection();return {anchor:s.anchorNode?.textContent,anchorOffset:s.anchorOffset,focus:s.focusNode?.textContent,focusOffset:s.focusOffset,text:s.toString()}}')
    page.keyboard.press('Control+c');page.wait_for_timeout(150)
    clipboard=page.evaluate("""async()=>{const items=[];for(const item of await navigator.clipboard.read()){const values={};for(const type of item.types)values[type]=await(await item.getType(type)).text();items.push({types:item.types,values});}return items}""")
    target=external.get_by_role('textbox',name='External plain text',exact=True);target.fill('')
    target.evaluate("""el=>el.addEventListener('paste',e=>{window.__externalPaste={trusted:e.isTrusted,types:[...e.clipboardData.types],values:{}};for(const type of e.clipboardData.types)window.__externalPaste.values[type]=e.clipboardData.getData(type);},{capture:true,once:true})""")
    target.click();external.keyboard.press('Control+v');external.wait_for_timeout(150)
    value=target.input_value();event=external.evaluate('window.__externalPaste')
    result={'url':page.url,'selection':selected,'expected':expected,'clipboard':clipboard,'externalPaste':event,'actualTextareaValue':value,'equal':value==expected}
    (EV/(name+'-full-comparison.json')).write_text(json.dumps(result,ensure_ascii=False,indent=2))
    snap(external,name+'-textarea')
    print('EXTERNAL COPY',name,len(expected),len(value),result['equal'],event['types'])
    return result
old_copy=copy_to_external(vp,'copy-before-v2-replacement',v2_edits['replacement']['expected'])
cp=new('copy-final','http://127.0.0.1:21562/?note='+v2_edits['replacement']['id'])
cp.context.grant_permissions(['clipboard-read','clipboard-write']);cp.wait_for_timeout(1000)
new_copy=copy_to_external(cp,'copy-after-v2-replacement',v2_edits['replacement']['expected'])
html_comparison={mime:{'before':old_copy['externalPaste']['values'].get(mime),'after':new_copy['externalPaste']['values'].get(mime),'equal':old_copy['externalPaste']['values'].get(mime)==new_copy['externalPaste']['values'].get(mime)} for mime in ['text/html','blocknote/html']}
(EV/'copy-native-html-before-after.json').write_text(json.dumps(html_comparison,ensure_ascii=False,indent=2))
copy_results={}
for name,item in v2_cases.items():
    cp.goto(item['url']);cp.wait_for_timeout(900)
    copy_results[name]=copy_to_external(cp,'copy-final-'+name,item['input'])
cp.goto(v2_cases['original']['url']);cp.wait_for_timeout(800)
first=cp.locator('[data-node-type="blockContainer"] > .bn-block-content > .bn-inline-content').first
first.click();cp.keyboard.press('Home')
for _ in range(5):cp.keyboard.press('ArrowRight')
for _ in range(9):cp.keyboard.press('Shift+ArrowRight')
copy_results['middle-range']=copy_to_external(cp,'copy-final-middle-range',data['body'][5:14],False)
first.click();cp.keyboard.press('Home')
for _ in range(5):cp.keyboard.press('ArrowRight')
first_text=data['body'].split('\n\n')[0];second_text=data['body'].split('\n\n')[1]
for _ in range(len(first_text)-5+1+80):cp.keyboard.press('Shift+ArrowRight')
selection=cp.evaluate('()=>{const s=getSelection();return {anchor:s.anchorNode?.textContent,anchorOffset:s.anchorOffset,focus:s.focusNode?.textContent,focusOffset:s.focusOffset,text:s.toString()}}')
assert selection['anchor']==first_text and selection['anchorOffset']==5 and selection['focus']==second_text,selection
expected_multi=first_text[5:]+'\n\n'+second_text[:selection['focusOffset']]
copy_results['multiple-paragraphs']=copy_to_external(cp,'copy-final-multiple-paragraphs',expected_multi,False)
(EV/'copy-final-results.json').write_text(json.dumps(copy_results,ensure_ascii=False,indent=2))
print('COPY HTML',[(k,v['equal']) for k,v in html_comparison.items()])
