#!/usr/bin/env python3
from pathlib import Path
ROOT=Path('/home/nvidia/ping/productive-ui')
prefix=(ROOT/'docs/reviews/v08/kanso-clipboard-49/08-integrated-native-replay.py').read_text().split("result={'passed':False,'stage':'start'}")[0]
prefix=prefix.replace('release-integration-49/kanso/native-replay','release-integration-49/kanso/native-links-roundtrip')
prefix=prefix.replace("ART/'dist-integrated-actual'","ART/'dist-integrated-external-links'")
exec(compile(prefix,'49-native-replay-helpers','exec'))
child=next(note for note in ORIGINAL['notes'] if note['id']=='7c3141f6-0cb3-42e0-a1a8-03b781721bce')
result={'passed':False,'stage':'start','earlierFailedReplay':'../native-replay/result.json'}
def create_note(page,title):
 page.keyboard.press('Escape');page.set_viewport_size({'width':1440,'height':1000})
 page.get_by_role('button',name='新增筆記',exact=True).filter(visible=True).first.click()
 page.get_by_role('textbox',name='筆記標題',exact=True).fill(title)
 editor=page.get_by_role('textbox',name='筆記內容',exact=True);editor.click()
 return editor
def clipboard_values(page):
 return page.evaluate("""async()=>{const items=[];for(const item of await navigator.clipboard.read()){const out={};for(const type of item.types)out[type]=await(await item.getType(type)).text();items.push(out);}return items;}""")
def copy_all(page):
 editor=page.get_by_role('textbox',name='筆記內容',exact=True)
 editor.click();page.keyboard.press('Control+Home');page.keyboard.press('Control+a');page.keyboard.press('Control+c')
 return text(page),clipboard_values(page)
def links_in(value):
 out=[]
 if isinstance(value,dict):
  if value.get('type')=='pageLink':out.append(value)
  for item in value.values():out.extend(links_in(item))
 elif isinstance(value,list):
  for item in value:out.extend(links_in(item))
 return out
with sync_playwright() as pw:
 try:
  base=launch('links-roundtrip',21876,BUILD)
  context,page=new_browser(pw,'links-roundtrip')
  page.goto(base,wait_until='networkidle');page.get_by_role('button',name='寫下第一篇筆記',exact=True).wait_for()
  page.screenshot(path=str(EV/'empty-first-use.jpg'))
  import_workspace(page,base,ARCHIVE,4)
  page.goto(base+'/?note='+child['id'],wait_until='networkidle');page.get_by_role('textbox',name='筆記內容',exact=True).wait_for()
  expected_child={'id':child['id'],'title':page.get_by_role('textbox',name='筆記標題',exact=True).input_value(),'body':text(page)}
  result['matrix']=matrix(page,'final',base)
  loaded=page.locator('script[src]').evaluate_all('(els)=>els.map(e=>e.getAttribute("src"))')
  assert expected_entry in loaded
  result['loadedEntry']=expected_entry
  result['stage']='native-and-external-rich-paste'
  rich_cases=[]
  for mode in ['native-clipboard','external-html-clipboard']:
   page.goto(base+'/?note='+original_main,wait_until='networkidle');page.get_by_role('textbox',name='筆記內容',exact=True).wait_for()
   original_text,clipboard=copy_all(page)
   source_copied=page.evaluate('navigator.clipboard.readText()')
   target=create_note(page,'完整頁面關聯｜'+mode)
   if mode=='external-html-clipboard':
    page.evaluate("""async items=>navigator.clipboard.write(items.map(values=>new ClipboardItem(Object.fromEntries(Object.entries(values).filter(([type])=>['text/plain','text/html'].includes(type)).map(([type,text])=>[type,new Blob([text],{type})])))))""",clipboard)
   page.keyboard.press('Control+v');page.wait_for_timeout(800)
   note_url=page.url;note_id=note_url.split('note=')[1].split('&')[0]
   record={'mode':mode,'sourceText':original_text,'sourceCopy':source_copied,'clipboard':clipboard,'actual':text(page),'html':target.inner_html(),'id':note_id,'url':note_url}
   record['copyEqual']=source_copied==original_text;record['pasteEqual']=record['actual']==original_text
   record['leadingNewlines']=len(record['actual'])-len(record['actual'].lstrip('\n'))
   save(mode+'-full',record)
   assert record['copyEqual'] and record['pasteEqual'] and record['leadingNewlines']==0
   link=page.get_by_role('link',name=child['title'],exact=True)
   link.scroll_into_view_if_needed();page.screenshot(path=str(EV/(mode+'-link-before-click.jpg')))
   record['hrefBeforeClick']=link.get_attribute('href')
   link.click();page.wait_for_url('**note='+child['id'],timeout=15000)
   page.get_by_role('textbox',name='筆記內容',exact=True).wait_for()
   record['destination']={'url':page.url,'title':page.get_by_role('textbox',name='筆記標題',exact=True).input_value(),'body':text(page)}
   record['destinationEqual']=record['destination']['title']==expected_child['title'] and record['destination']['body']==expected_child['body']
   assert record['destinationEqual']
   page.screenshot(path=str(EV/(mode+'-child-after-click.jpg')))
   save(mode+'-full',record);rich_cases.append(record)
  result['richCases']=rich_cases
  result['stage']='literal-and-middle-edit'
  editor=create_note(page,'完整原文與中段修訂｜Final')
  paste(page,literal['input'])
  literal_record={'input':literal['input'],'actual':text(page),'links':editor.locator('a').evaluate_all('(els)=>els.map(e=>({text:e.innerText,href:e.getAttribute("href")}))'),'url':page.url}
  assert literal_record['actual']==literal_record['input'] and not literal_record['links']
  paragraph=editor.locator('p.bn-inline-content').nth(5)
  paragraph.scroll_into_view_if_needed();paragraph.click(click_count=3)
  selected=page.evaluate('getSelection().toString()');assert selected and selected in literal_record['input']
  replacement=selected.rstrip('\n')+' 中段確認：保留所有前後段落與原生頁面連結。'+selected[len(selected.rstrip('\n')):]
  expected=literal_record['input'].replace(selected,replacement,1)
  page.keyboard.insert_text(replacement);page.wait_for_timeout(800)
  literal_record.update(selected=selected,replacement=replacement,expectedAfterEdit=expected,actualAfterEdit=text(page))
  assert literal_record['actualAfterEdit']==expected
  assert copy_external(page,'literal-middle-external-copy',expected)['equal']
  save('literal-and-middle-edit',literal_record);result['literal']=literal_record
  archive,source=native_export(page,'source-before-browser-reopen')
  result['originalNotes']=[{'id':note['id'],'differences':differences(note,next((row for row in source['notes'] if row['id']==note['id']),None))} for note in ORIGINAL['notes']]
  assert all(not row['differences'] for row in result['originalNotes'])
  for record in rich_cases:
   note=next(row for row in source['notes'] if row['id']==record['id'])
   native_links=links_in(note['content'])
   assert len(native_links)==1 and native_links[0]['props']=={'noteId':child['id'],'label':child['title']},native_links
   record['nativePageLinks']=native_links
  context.close();contexts.remove(context)
  context,page=new_browser(pw,'links-roundtrip')
  page.goto(literal_record['url'],wait_until='networkidle');page.get_by_role('textbox',name='筆記內容',exact=True).wait_for()
  assert text(page)==expected
  restarted_archive,restarted=native_export(page,'source-after-browser-reopen')
  result['reopenDifferences']=differences(source,restarted)
  assert source['notes']==restarted['notes'] and source['links']==restarted['links']
  result['stage']='fresh-native-transfer'
  fresh_base=launch('links-roundtrip-fresh',21882,BUILD)
  fresh_context,fresh=new_browser(pw,'links-roundtrip-fresh')
  fresh.goto(fresh_base,wait_until='networkidle');fresh.get_by_role('button',name='寫下第一篇筆記',exact=True).wait_for()
  import_workspace(fresh,fresh_base,restarted_archive,len(restarted['notes']))
  fresh_context.close();contexts.remove(fresh_context)
  fresh_context,fresh=new_browser(pw,'links-roundtrip-fresh')
  for record in rich_cases:
   fresh.goto(fresh_base+'/?note='+record['id'],wait_until='networkidle');fresh.get_by_role('textbox',name='筆記內容',exact=True).wait_for()
   assert text(fresh)==record['sourceText']
   fresh.get_by_role('link',name=child['title'],exact=True).click()
   fresh.wait_for_url('**note='+child['id'],timeout=15000)
   fresh.get_by_role('textbox',name='筆記內容',exact=True).wait_for()
   assert text(fresh)==expected_child['body']
  fresh_archive,transferred=native_export(fresh,'fresh-after-browser-reopen')
  result['transferDifferences']=differences(restarted,transferred)
  result['allNotes']=[{'id':note['id'],'differences':differences(note,next((row for row in transferred['notes'] if row['id']==note['id']),None))} for note in restarted['notes']]
  result['allNotesEqual']=all(not row['differences'] for row in result['allNotes']);result['allLinksEqual']=restarted['links']==transferred['links']
  assert result['allNotesEqual'] and result['allLinksEqual']
  result['attachments']=[]
  with zipfile.ZipFile(restarted_archive) as a,zipfile.ZipFile(fresh_archive) as b:
   for attachment in restarted['attachments']:
    matched=next(row for row in transferred['attachments'] if row['id']==attachment['id'])
    before=a.read('attachments/'+attachment['path']);after=b.read('attachments/'+matched['path'])
    result['attachments'].append({'id':attachment['id'],'bytes':len(before),'equal':before==after})
  assert all(row['equal'] for row in result['attachments'])
  result.update(passed=True,stage='complete',noteCount=len(transferred['notes']),nativeAndExternalChildTargetsPreserved=True)
 except Exception:
  result['error']=traceback.format_exc()
  try:page.screenshot(path=str(EV/'first-unsuccessful-step.jpg'))
  except Exception:pass
  raise
 finally:
  save('result',result)
  print(json.dumps({key:result.get(key) for key in ['passed','stage','error','noteCount','allNotesEqual','allLinksEqual','nativeAndExternalChildTargetsPreserved']},ensure_ascii=False),flush=True)
  for context in contexts:
   try:context.close()
   except Exception:pass
  for process,output in owned:
   if process.poll() is None:
    process.terminate()
    try:process.wait(timeout=15)
    except subprocess.TimeoutExpired:process.kill();process.wait(timeout=5)
   output.close()
