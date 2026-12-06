# Final verification uses the actually loaded v2 bundle; earlier mismatched-bundle observations remain.
page=k49v2Page
page.goto('http://127.0.0.1:21876/?note='+k49sourceNote['id'],wait_until='networkidle')
editor=page.get_by_role('textbox',name='筆記內容',exact=True);editor.wait_for()
entry=page.locator('script[src]').evaluate_all('(els)=>els.map(e=>e.getAttribute("src"))')
assert entry==['/assets/index-DMDp7GAU.js'],entry
sourceText=editor.inner_text()
fonts=page.evaluate(k49enlargeJS)
editor.click();page.keyboard.press('Control+Home');page.keyboard.press('Control+a');page.keyboard.press('Control+c')
clipboard=read_clipboard49(page)
sourceCopy=external_paste49(k49v2Context)
page.evaluate('window.__puiTextEnlargement?.restore()')
target=make_note49(page,'完整原生富文字｜Final current bundle')
page.evaluate("""async items=>navigator.clipboard.write(items.map(values=>new ClipboardItem(Object.fromEntries(Object.entries(values).filter(([type])=>['text/plain','text/html'].includes(type)).map(([type,text])=>[type,new Blob([text],{type})])))))""",clipboard)
page.screenshot(path=str(k49ev/'current-v2-empty-before-rich.jpg'))
page.keyboard.press('Control+v');page.wait_for_timeout(800)
rich={'sourceText':sourceText,'sourceCopy':sourceCopy,'clipboard':clipboard,'pastedText':target.inner_text(),'html':target.inner_html(),'url':page.url,'fonts':fonts,'loadedScripts':entry}
rich['sourceCopyEqual']=rich['sourceCopy']==sourceText
rich['pastedEqual']=rich['pastedText']==sourceText
rich['leadingNewlines']=len(rich['pastedText'])-len(rich['pastedText'].lstrip('\n'))
write_json(k49ev/'current-v2-final-rich-complete.json',rich)
assert rich['sourceCopyEqual'] and rich['pastedEqual'] and rich['leadingNewlines']==0
editor=make_note49(page,'格式與明確連結｜Final current bundle')
page.evaluate('async x=>navigator.clipboard.write([new ClipboardItem({"text/plain":new Blob([x.text],{type:"text/plain"}),"text/html":new Blob([x.html],{type:"text/html"})})])',{'text':k49adjacent['richPlain'],'html':k49adjacent['richHTML']})
page.keyboard.press('Control+v');page.wait_for_timeout(700)
explicit={'input':k49adjacent['richPlain'],'actual':editor.inner_text(),'html':editor.inner_html(),'bold':editor.locator('strong,b').all_text_contents(),'links':editor.locator('a').evaluate_all('(els)=>els.map(e=>({text:e.innerText,href:e.getAttribute("href")}))'),'url':page.url}
explicit['equal']=explicit['input']==explicit['actual']
write_json(k49ev/'current-v2-explicit-rich-complete.json',explicit)
assert explicit['equal'] and explicit['bold'] and any(link['href']=='https://example.test/route_plan_2026' for link in explicit['links'])
k49finalRich=rich;k49finalExplicit=explicit
print('CURRENT_V2_FINAL',{'literalEqual':k49v2current['equal'],'unwantedAutoLinks':len(k49v2current['links']),'richEqual':rich['pastedEqual'],'sourceCopyEqual':rich['sourceCopyEqual'],'leadingNewlines':rich['leadingNewlines'],'explicitRichEqual':explicit['equal'],'explicitLinks':explicit['links']},flush=True)
# Preserve the final two-file implementation separately from the first attempt.
k49FinalPaths=['src/lib/editorClipboard.ts','src/components/BlockEditor.tsx']
k49FinalPatch=[]
for name in k49FinalPaths:
 final=(r49/'source-v2'/name).read_bytes();before=(k49ev/'source-before'/name).read_bytes()
 path=k49doc/'source-after'/name;path.parent.mkdir(parents=True,exist_ok=True);path.write_bytes(final)
 path=k49doc/'source-before'/name;path.parent.mkdir(parents=True,exist_ok=True);path.write_bytes(before)
 k49FinalPatch.extend(difflib.unified_diff(before.decode().splitlines(True),final.decode().splitlines(True),fromfile='a/'+name,tofile='b/'+name))
(k49doc/'source.patch').write_text(''.join(k49FinalPatch))
k49integration=repo/'.artifacts/release-integration-49/kanso'
k49integration.mkdir(parents=True,exist_ok=True)
k49integratedEvidence=repo/'evidence/v08/release-integration-49/kanso'
k49integratedEvidence.mkdir(parents=True,exist_ok=True)
k49allPaths=['src/App.tsx','src/components/KnowledgeDesk.tsx','src/workspace-modern.css','src/components/CanvasEditor.tsx']+k49FinalPaths
k49integratedBefore={};k49integratedAfter={};mergeResults=[]
for name in k49allPaths:
 sourceDoc=k49doc if name in k49FinalPaths else repo/'docs/reviews/v08/kanso-refinement-48'
 base=(sourceDoc/'source-before'/name).read_bytes();after=(sourceDoc/'source-after'/name).read_bytes();current=(k40actual/name).read_bytes()
 k49integratedBefore[name]=current
 if current==base:
  merged=after;method='unchanged-preimage'
 else:
  temp=k49integration/'merge-inputs'/name;temp.parent.mkdir(parents=True,exist_ok=True)
  paths=[temp.with_suffix(temp.suffix+'.'+suffix) for suffix in ['after','before','current']]
  for path,value in zip(paths,[after,base,current]):path.write_bytes(value)
  result=subprocess.run(['git','merge-file','-p',*map(str,paths)],capture_output=True)
  assert result.returncode==0,(name,result.stderr.decode(),result.stdout.decode())
  merged=result.stdout;method='three-way-merge'
 k49integratedAfter[name]=merged
 for kind,value in [('source-before',current),('source-after',merged)]:
  target=k49integratedEvidence/kind/name;target.parent.mkdir(parents=True,exist_ok=True);target.write_bytes(value)
 mergeResults.append({'path':name,'method':method})
(k49integratedEvidence/'source.patch').write_text(''.join(''.join(difflib.unified_diff(k49integratedBefore[name].decode().splitlines(True),k49integratedAfter[name].decode().splitlines(True),fromfile='a/'+name,tofile='b/'+name)) for name in k49allPaths))
write_json(k49integratedEvidence/'prepared-merge.json',{'at':datetime.now(timezone.utc).isoformat(),'files':mergeResults,'actualSourceChanged':False})
print('INTEGRATED49_PREPARED',mergeResults,flush=True)
