import re,json
shell_results=[]
def shell_at(route,width,height,double):
 qShell.set_viewport_size({'width':width,'height':height})
 qShell.goto('http://127.0.0.1:24371/#/'+route,wait_until='domcontentloaded')
 qShell.reload(wait_until='domcontentloaded');qShell.locator('main').wait_for()
 target='.training-preferences' if route.startswith('settings/preferences') else '.session-item' if route=='train' else 'main'
 qShell.locator(target).first.wait_for();qShell.evaluate('document.fonts.ready');qShell.wait_for_timeout(250)
 if double:qShell.evaluate((D174/'text200.js').read_text())
 if route.startswith('settings/preferences'):qShell.locator('.training-preferences').scroll_into_view_if_needed()
 else:qShell.evaluate('window.scrollTo(0,0)')
 qShell.wait_for_timeout(100)
def shell_capture(label,double):
 qShell.mouse.move(0,0)
 geometry=qShell.evaluate("""() => {
 const box=e=>e?.getBoundingClientRect().toJSON()||null;
 const ink=e=>{const r=document.createRange();r.selectNodeContents(e);return [...r.getClientRects()].map(x=>x.toJSON())};
 const nodes=[...document.querySelectorAll('.mobile-nav>a,.mobile-nav>button')].filter(e=>e.checkVisibility());
 const items=nodes.map(e=>({text:e.innerText,box:box(e),ink:ink(e.querySelector('span')),points:[.1,.3,.5,.7,.9].flatMap(x=>[.1,.3,.5,.7,.9].map(y=>{const r=e.getBoundingClientRect(),hit=document.elementFromPoint(r.left+x*r.width,r.top+y*r.height);return e===hit||e.contains(hit)}))}));
 const weekday=[...document.querySelectorAll('.workout-calendar-weekdays>span')].filter(e=>e.checkVisibility()).map(e=>({text:e.textContent,box:box(e),ink:ink(e)}));
 return {url:location.href,viewport:{width:innerWidth,height:innerHeight},rootFont:getComputedStyle(document.documentElement).fontSize,zoom:getComputedStyle(document.documentElement).zoom,overflow:document.documentElement.scrollWidth-innerWidth,items,weekday,coach:{parentId:document.querySelector('.page-coach-launcher')?.parentElement?.id,box:box(document.querySelector('.page-coach-launcher'))},trainingSave:box([...document.querySelectorAll('button')].find(e=>e.textContent==='Save training settings'))}
 }""")
 audit=qShell.evaluate((D174/'font-audit.js').read_text()) if double else None
 record={'case':label,'geometry':geometry,'fontAudit':audit}
 write_json(EShell/'raw'/(label+'.json'),record)
 qShell.screenshot(path=str(EShell/(label+'.jpg')),type='jpeg',quality=88)
 shell_results.append({'case':label,'overflow':geometry['overflow'],'rootFont':geometry['rootFont'],'zoom':geometry['zoom'],'allNavHitPoints':all(all(i['points']) for i in geometry['items']),'fontMismatches':len(audit['mismatches']) if audit else None,'fontUncovered':len(audit['uncovered']) if audit else None})
 print('SHELL_CAPTURE',shell_results[-1],flush=True)
 assert geometry['overflow']<=0
 assert all(all(i['points']) for i in geometry['items'])
 if audit:assert not audit['mismatches'] and not audit['uncovered']
 return record
for route,label,width,height,double in [
 ('train','history-1440x960-1x',1440,960,False),
 ('train','history-1440x960-2x',1440,960,True),
 ('train','history-390x480-1x',390,480,False),
 ('train','history-320x568-2x',320,568,True),
 ('settings/preferences','preferences-320x568-2x',320,568,True)]:
 shell_at(route,width,height,double);shell_capture('after-'+label,double)
write_json(EShell/'layout-matrix.json',shell_results)
print('SHELL_MATRIX_COMPLETE',len(shell_results),flush=True)
