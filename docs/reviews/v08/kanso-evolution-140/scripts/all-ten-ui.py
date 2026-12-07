before_offline_native=json.loads(zipfile.ZipFile(EV/'candidate-before-offline.zip').read('workspace.json'))
before_offline_by_id={n['id']:n for n in before_offline_native['notes']}
def inline_text(value):
 if isinstance(value,str):return value
 if isinstance(value,list):return ''.join(inline_text(x) for x in value)
 if isinstance(value,dict):return value.get('text','')+inline_text(value.get('content',[]))
 return ''
def check_all_ui(stage,expected_records):
 results=[]
 for n in expected_records:
  select_note(n['id'])
  blocks=[]
  for b in n['content']['blocks']:
   block=page.locator('.note-primary .bn-block[data-node-type="blockContainer"][data-id="'+b['id']+'"]')
   block.wait_for()
   record={'id':b['id'],'type':b['type']}
   if b['type']=='paragraph':
    expected=inline_text(b.get('content',[]))
    actual=block.locator(':scope > .bn-block-content > .bn-inline-content').evaluate(r"""e=>{function text(n){if(n.nodeType===3)return n.nodeValue;if(n.nodeName==='BR')return n.classList?.contains('ProseMirror-trailingBreak')?'':'\n';return [...n.childNodes].map(text).join('');}return text(e);}""")
    record.update({'expectedFullText':expected,'actualFullText':actual,'equal':actual==expected})
    assert actual==expected,{'stage':stage,'note':n['id'],'block':b['id'],'expected':repr(expected),'actual':repr(actual)}
   elif b['type']=='image':
    img=block.locator('img').first
    img.scroll_into_view_if_needed()
    img.wait_for()
    page.wait_for_function('(src)=>[...document.images].some(i=>i.src.includes(src)&&i.complete&&i.naturalWidth>0)',arg=b['props']['url'])
    image_data=img.evaluate('(e)=>({src:e.getAttribute("src"),complete:e.complete,width:e.naturalWidth,height:e.naturalHeight})')
    assert image_data['width']==720 and image_data['height']==440
    record.update({'image':image_data,'expectedNativeUrl':b['props']['url']})
   elif b['type']=='pageLink':
    record.update({'expectedFullLabel':b['props']['label'],'actualText':block.inner_text()})
    assert b['props']['label'] in record['actualText']
   else:raise AssertionError(('Unexpected block type',b['type']))
   blocks.append(record)
  results.append({'id':n['id'],'title':n['title'],'actualTitle':page.get_by_role('textbox',name='筆記標題',exact=True).input_value(),'fullVisibleText':note_text(),'blocks':blocks})
  (EV/(stage+'-all-ten-full-ui.json')).write_text(json.dumps(results,ensure_ascii=False,indent=2))
  emit({'stage':stage,'note':n['id'],'blocks':len(blocks),'fullTextChars':len(results[-1]['fullVisibleText'])})
 return results
online_ui=check_all_ui('online',before_offline_native['notes'])
select_note(main_id)
page.get_by_role('button',name='設定',exact=True).click()
emit({'settings':page.locator('[role="dialog"]').inner_text()})
