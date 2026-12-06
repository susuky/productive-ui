# Reproduce the exact browser and the 200% text/copy/restore sequence from cold45.
k49browserExecutable='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'
k49enlargeSource=(repo/'skills/productive-ui/scripts/text-enlargement.mjs').read_text().replace('export ','')
k49enlargeJS='async()=>{'+k49enlargeSource+';return await enlargeText(2);}'
k49browser159={};k49browser159results={}
for name,port in [('before',21874),('after',21876)]:
 k49contexts[name].close()
 context=pui_pw.chromium.launch_persistent_context(str(r49/(name+'-chromium159-profile')),executable_path=k49browserExecutable,headless=True,viewport={'width':1440,'height':1000},permissions=['clipboard-read','clipboard-write'],args=['--no-sandbox','--disable-dev-shm-usage'])
 page=context.pages[0];page.goto('http://127.0.0.1:'+str(port)+'/?note='+k49sourceNote['id'],wait_until='networkidle');page.bring_to_front()
 editor=page.get_by_role('textbox',name='筆記內容',exact=True);editor.wait_for(state='visible')
 fonts={}
 for label,viewport in [('phone',{'width':390,'height':844}),('short',{'width':390,'height':480}),('desktop',{'width':1440,'height':1000})]:
  page.set_viewport_size(viewport);fonts[label]=page.evaluate(k49enlargeJS)
  if label!='desktop':page.evaluate('window.__puiTextEnlargement.restore()')
 page.get_by_label('筆記標題',exact=True).scroll_into_view_if_needed()
 editor.click();page.keyboard.press('Control+A');page.keyboard.press('Control+C')
 copied=page.evaluate('navigator.clipboard.readText()')
 page.keyboard.press('ArrowLeft');page.evaluate('window.__puiTextEnlargement.restore()')
 clipboard=read_clipboard49(page);sourceText=editor.inner_text();sourceHTML=editor.inner_html()
 page.get_by_role('button',name='新增筆記',exact=True).filter(visible=True).first.click()
 page.get_by_label('筆記標題',exact=True).fill('空白貼上位置觀察｜Chromium 159 '+name)
 target=page.get_by_role('textbox',name='筆記內容',exact=True)
 blank={'html':target.inner_html(),'body':target.inner_text()}
 target.click()
 selection=page.evaluate('(()=>{const s=getSelection();return {anchor:s.anchorNode?.parentElement?.outerHTML,anchorOffset:s.anchorOffset,focusOffset:s.focusOffset}})()')
 page.screenshot(path=str(k49ev/(name+'-159-empty-position.png')))
 page.keyboard.press('Control+V');page.wait_for_timeout(600)
 pasted=target.inner_text();html=target.inner_html()
 page.screenshot(path=str(k49ev/(name+'-159-rich-paste.png')))
 result={'browserVersion':context.browser.version,'sourceText':sourceText,'sourceHTML':sourceHTML,'sourceCopied':copied,'clipboard':clipboard,'destinationBefore':blank,'selectionBeforePaste':selection,'pastedText':pasted,'pastedHTML':html,'url':page.url,'leadingNewlines':len(pasted)-len(pasted.lstrip('\n')),'sourceCopyEqual':copied==sourceText,'pasteEqualsSource':pasted==sourceText,'fonts':fonts}
 k49browser159[name]={'context':context,'page':page,'profile':r49/(name+'-chromium159-profile'),'url':page.url}
 k49browser159results[name]=result
 write_json(k49ev/(name+'-chromium159-complete-replay.json'),result)
 print('CHROMIUM159_REPLAY',name,context.browser.version,'leadingNewlines',result['leadingNewlines'],'sourceCopyEqual',result['sourceCopyEqual'],'pasteEqualsSource',result['pasteEqualsSource'],flush=True)
