import base64,html
adjacent_results={}
def new_note(page,title):
 page.keyboard.press('Escape');page.set_viewport_size({'width':1440,'height':1000});page.get_by_role('button',name='新增筆記',exact=True).click();page.get_by_role('textbox',name='筆記標題',exact=True).fill(title);page.get_by_role('textbox',name='筆記內容',exact=True).click();page.context.grant_permissions(['clipboard-read','clipboard-write'])
def watch_paste(page):
 page.get_by_role('textbox',name='筆記內容',exact=True).evaluate("""el=>el.addEventListener('paste',async e=>{
 window.__pasteEvidence={trusted:e.isTrusted,types:[...e.clipboardData.types],values:{},files:[]};const saved=window.__pasteEvidence;
 for(const type of e.clipboardData.types)if(type!=='Files')saved.values[type]=e.clipboardData.getData(type);
 for(const file of e.clipboardData.files){const bytes=new Uint8Array(await file.arrayBuffer());let binary='';for(const value of bytes)binary+=String.fromCharCode(value);saved.files.push({name:file.name,type:file.type,size:file.size,base64:btoa(binary)});}
 },{capture:true,once:true})""")
def save_paste(page,name):
 page.wait_for_timeout(1400);evidence=page.evaluate('()=>window.__pasteEvidence');(EV/(name+'-paste-event.json')).write_text(json.dumps(evidence,ensure_ascii=False,indent=2))
 for i,item in enumerate(evidence.get('files',[])):(EV/(name+'-clipboard-file-'+str(i)+'.png')).write_bytes(base64.b64decode(item['base64']))
 actual=page.get_by_role('textbox',name='筆記內容',exact=True).inner_text();(EV/(name+'-actual.txt')).write_text(actual);snap(page,name);return {'url':page.url,'actual':actual,'paste':evidence}
rich_plain='Rich handover｜太字與連結\n\n茶水 1.75 L；原始安排\n\n'+data['body']
rich_html='<h2>Rich handover｜太字與連結</h2><p><strong>茶水 1.75 L</strong>；<a href="https://example.test/route_plan_2026">原始安排</a></p>'+''.join('<p>'+html.escape(x).replace('\n','<br>')+'</p>' for x in data['body'].split('\n\n'))
markdown='# 原生 Markdown｜明確格式\n\n'+data['body']+'\n\n- **志工提醒**：集合 14:15，茶水 1.75 L。'
formula='$\\frac{1}{2} + \\alpha = 0.5$'
image_b64=base64.b64encode((EV/'before-02-phone-canvas.png').read_bytes()).decode()
for phase,page in [('before',bp),('final',fp)]:
 results={}
 new_note(page,phase+' HTML｜完整格式');watch_paste(page);page.evaluate('async x=>navigator.clipboard.write([new ClipboardItem({"text/plain":new Blob([x.text],{type:"text/plain"}),"text/html":new Blob([x.markup],{type:"text/html"})})])',{'text':rich_plain,'markup':rich_html});page.keyboard.press('Control+v');results['html']=save_paste(page,phase+'-adjacent-html')
 new_note(page,phase+' Math｜公式');watch_paste(page);page.evaluate('(s)=>navigator.clipboard.writeText(s)',formula);page.keyboard.press('Control+v');results['math']=save_paste(page,phase+'-adjacent-math')
 new_note(page,phase+' Image｜剪貼簿檔案');watch_paste(page);page.evaluate("""async b64=>{const bytes=Uint8Array.from(atob(b64),x=>x.charCodeAt(0));await navigator.clipboard.write([new ClipboardItem({"image/png":new Blob([bytes],{type:"image/png"}),"text/html":new Blob(['<img src="data:image/png;base64,'+b64+'">'],{type:"text/html"})})]);}""",image_b64);page.keyboard.press('Control+v');results['file']=save_paste(page,phase+'-adjacent-file');page.wait_for_timeout(700)
 new_note(page,phase+' Markdown｜明確MIME');watch_paste(page)
 try:
  page.evaluate('async s=>navigator.clipboard.write([new ClipboardItem({"text/markdown":new Blob([s],{type:"text/markdown"})})])',markdown);page.keyboard.press('Control+v');method='trusted clipboard'
 except Exception as error:
  (EV/(phase+'-markdown-clipboard-first-failure.txt')).write_text(str(error));log({'case':phase+'-explicit-markdown','firstClipboardFailure':str(error)})
  page.get_by_role('textbox',name='筆記內容',exact=True).evaluate('(el,text)=>{const data=new DataTransfer();data.setData("text/markdown",text);el.dispatchEvent(new ClipboardEvent("paste",{clipboardData:data,bubbles:true,cancelable:true}));}',markdown);method='explicit text/markdown ClipboardEvent after browser rejected ClipboardItem'
 results['markdown']=save_paste(page,phase+'-adjacent-markdown');results['markdown']['method']=method;adjacent_results[phase]=results
 print('ADJACENT',phase,[(name,r['paste']['types'],r['paste']['trusted']) for name,r in results.items()])
(EV/'adjacent-inputs.json').write_text(json.dumps({'richPlain':rich_plain,'richHTML':rich_html,'markdown':markdown,'formula':formula,'imageSource':'before-02-phone-canvas.png'},ensure_ascii=False,indent=2))
(EV/'adjacent-results.json').write_text(json.dumps(adjacent_results,ensure_ascii=False,indent=2))
