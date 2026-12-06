import base64
k49adjacent=json.loads((repo/'evidence/v08/kanso-refinement-42/adjacent-inputs.json').read_text())
k49compatibility={}
def make_note49(page,title):
 page.keyboard.press('Escape');page.set_viewport_size({'width':1440,'height':1000})
 page.get_by_role('button',name='新增筆記',exact=True).click()
 page.get_by_label('筆記標題',exact=True).fill(title)
 editor=page.get_by_role('textbox',name='筆記內容',exact=True);editor.click()
 return editor
for name,handle in k49browser159.items():
 page=handle['page'];records={}
 for case in ['literal','html']:
  editor=make_note49(page,'完整輸入相容性｜'+name+' '+case)
  expected=k49original['main']['body'] if case=='literal' else k49adjacent['richPlain']
  if case=='literal':
   page.evaluate('async text=>navigator.clipboard.writeText(text)',expected)
  else:
   page.evaluate('async x=>navigator.clipboard.write([new ClipboardItem({"text/plain":new Blob([x.text],{type:"text/plain"}),"text/html":new Blob([x.html],{type:"text/html"})})])',{'text':expected,'html':k49adjacent['richHTML']})
  page.keyboard.press('Control+v');page.wait_for_timeout(800)
  actual=editor.inner_text();html=editor.inner_html()
  record={'input':expected,'actual':actual,'equal':actual==expected,'html':html,'url':page.url,'links':editor.locator('a').evaluate_all('(els)=>els.map(e=>({text:e.innerText,href:e.getAttribute("href")}))'),'boldText':editor.locator('strong,b').all_text_contents()}
  page.screenshot(path=str(k49ev/(name+'-159-'+case+'.png')))
  records[case]=record
  write_json(k49ev/(name+'-159-'+case+'-complete.json'),record)
  print('COMPAT49',name,case,'equal',record['equal'],'links',len(record['links']),'bold',record['boldText'],flush=True)
 k49compatibility[name]=records
# Actual middle selection and edit in a long pasted document, without replacing the document.
handle=k49browser159['after'];page=handle['page'];page.goto(handle['url'],wait_until='networkidle')
editor=page.get_by_role('textbox',name='筆記內容',exact=True);editor.wait_for(state='visible')
beforeEdit=editor.inner_text()
paragraph=editor.locator('p.bn-inline-content').nth(5);paragraph.scroll_into_view_if_needed();paragraph.click(click_count=3)
selected=page.evaluate('getSelection().toString()')
assert selected and selected in beforeEdit
replacement=selected.rstrip('\n')+' 中段確認：保留所有前後段落與原生頁面連結。'+selected[len(selected.rstrip('\n')):]
expectedEdit=beforeEdit.replace(selected,replacement,1)
page.keyboard.insert_text(replacement);page.wait_for_timeout(900)
afterEdit=editor.inner_text()
edit={'original':beforeEdit,'selected':selected,'replacement':replacement,'expected':expectedEdit,'actual':afterEdit,'equal':afterEdit==expectedEdit,'url':page.url}
write_json(k49ev/'middle-edit-complete.json',edit)
assert edit['equal']
editor.click();page.keyboard.press('Control+Home');page.keyboard.press('Control+A');page.keyboard.press('Control+C')
edit['externalCopy']=external_paste49(handle['context']);edit['externalEqual']=edit['externalCopy']==expectedEdit
write_json(k49ev/'middle-edit-complete.json',edit);assert edit['externalEqual']
k49edited=edit
print('MIDDLE49_COMPLETE',len(expectedEdit),edit['equal'],edit['externalEqual'],flush=True)
assert k49compatibility['after']['literal']['equal'] and k49compatibility['after']['html']['equal']
assert k49compatibility['after']['html']['boldText']
assert any(link['href']=='https://example.test/route_plan_2026' for link in k49compatibility['after']['html']['links'])
assert not any('interview-Aki.md' in link['href'] for link in k49compatibility['after']['literal']['links'])
