from playwright.sync_api import expect
source_file=repo/'evidence/v08/ordinary-cold-23/downloads/h-notes-original-stillwork-notes-2026-12-05.json'
home_input=json.loads((repo/'docs/reviews/v08/ordinary-cold-23/authored-inputs.json').read_text())['home']
h25_expected=json.loads(source_file.read_text())
h25_contexts={}
h25_pairs=[]
h25_browser_errors=[]
for label,origin in [('before','http://127.0.0.1:6590'),('after','http://127.0.0.1:5840')]:
    ctx=pui_browser.new_context(viewport={'width':1440,'height':900},accept_downloads=True)
    ctx.add_init_script("""window.__homeEvents=[];for(const type of ['pointerdown','input','change','submit'])document.addEventListener(type,e=>{window.__homeEvents.push({type,time:performance.now(),id:e.target.id,tag:e.target.tagName,value:typeof e.target.value==='string'?e.target.value:null})},true);""")
    page=ctx.new_page();page.on('pageerror',lambda error,label=label:h25_browser_errors.append({'product':label,'error':str(error)}))
    h25_contexts[label]={'context':ctx,'page':page,'origin':origin}
    page.goto(origin+'/demo/?scene=editor&mode=after',wait_until='networkidle')
    page.get_by_role('button',name='New',exact=True).wait_for()
    page.locator('.notes-data-menu>summary').click()
    page.locator('#notes-import-file').set_input_files(str(source_file))
    page.locator('#confirm-notes-import').click()
    page.locator('#notes-import-dialog').wait_for(state='hidden')
    target=page.locator('.note-row').filter(has_text=home_input['title']).first
    target.click()
    expect(page.locator('#note-title')).to_have_value(home_input['title'])
    body=page.locator('#note-body').input_value()
    record={'label':label,'inputFile':str(source_file.relative_to(repo)),'body':body,'title':page.locator('#note-title').input_value()}
    page.locator('#toast').wait_for(state='hidden')
    page.screenshot(path=str(h25raw/(label+'-document-1440x900.png')))
    record['document']=page.evaluate("""()=>{const box=s=>{const e=document.querySelector(s),r=e?.getBoundingClientRect();return r?{x:r.x,y:r.y,width:r.width,height:r.height,visible:!!e.getClientRects().length}:null};return {content:box('.document-content'),editor:box('.editor-panel'),outline:box('.outline'),wordCount:document.querySelector('#word-count').textContent,overflow:document.documentElement.scrollWidth-innerWidth}}""")
    page.set_viewport_size({'width':390,'height':844})
    page.get_by_role('button',name='Back to documents',exact=True).click()
    page.screenshot(path=str(h25raw/(label+'-list-390x844.png')))
    record['phoneList']=page.evaluate("""()=>{const e=document.querySelector('.notes-panel'),r=e.getBoundingClientRect();return {y:r.y,height:r.height,headingVisible:!!document.querySelector('.workspace-heading').getClientRects().length,searchVisible:!!document.querySelector('#notes-search')?.getClientRects().length,overflow:document.documentElement.scrollWidth-innerWidth}}""")
    page.set_viewport_size({'width':1440,'height':900})
    page.locator('button[data-scene="inbox"]:visible').first.click()
    page.locator('#reply-text').fill(home_input['reply'])
    expect(page.locator('#reply-text')).to_have_value(home_input['reply'])
    page.screenshot(path=str(h25raw/(label+'-reply-1440x900.png')))
    record['reply']=page.locator('#reply-text').evaluate("""e=>({height:e.getBoundingClientRect().height,clientHeight:e.clientHeight,scrollHeight:e.scrollHeight,value:e.value})""")
    record['events']=page.evaluate('window.__homeEvents')
    h25_pairs.append(record)
    (h25raw/(label+'-matched-observation.json')).write_text(json.dumps(record,ensure_ascii=False,indent=2)+'\n')
(h25raw/'matched-comparison.json').write_text(json.dumps({'createdAt':datetime.now(timezone.utc).isoformat(),'pairs':h25_pairs,'browserErrors':h25_browser_errors},ensure_ascii=False,indent=2)+'\n')
print('HOME25_MATCHED',json.dumps([{k:v for k,v in r.items() if k in ['label','document','phoneList','reply']} for r in h25_pairs],ensure_ascii=False))
