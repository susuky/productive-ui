def reset_view(p,ctx,width=1440,height=900,zoom=1):
 p.set_viewport_size({'width':width,'height':height})
 set_zoom(ctx,p,zoom)
 p.evaluate("()=>{document.activeElement?.blur();window.scrollTo(0,0);for(const e of document.querySelectorAll('*'))if(e.scrollTop)e.scrollTop=0}")
 p.wait_for_timeout(250)
def fresh_source(p):
 p.evaluate("async()=>{const r=await navigator.serviceWorker.getRegistration();if(r)await r.update()}")
 p.wait_for_timeout(800);p.reload(wait_until='networkidle');p.wait_for_timeout(400)
for k,p in pages_after.items():
 fresh_source(p)
 reset_view(p,ctx_after)
 print('FORM',k,p.locator('input,textarea,select').evaluate_all("(es)=>es.filter(e=>e.getBoundingClientRect().width).map(e=>({id:e.id,name:e.name,type:e.type,value:e.value.slice(0,160)}))"))
for label in ['candidate-a','candidate-b']:
 p=empty_pages[label];fresh_source(p);reset_view(p,ctx_empty)
 shot(p,label+'-stillwork-empty-corrected-desktop')
p=pages_alt['stillwork'];fresh_source(p);reset_view(p,ctx_alt)
p.locator('button[data-scene="editor"]:visible').click()
if p.locator('#preview-note').inner_text().strip()=='Read':p.locator('#preview-note').click()
reset_view(p,ctx_alt);shot(p,'candidate-b-stillwork-corrected-desktop')
for label,p,ctx in [('candidate-a',pages_after['photography'],ctx_after),('candidate-b',pages_alt['photography'],ctx_alt)]:
 p.goto(p.url.split('#')[0]+'#studio');p.locator('#studio-filter').select_option('all')
 p.locator('[data-studio-entry="4c3dff12-ae86-4a85-8361-d87f2f4f0c8d"]').click()
 for size in ['desktop','200','320']:
  reset_view(p,ctx,320 if size=='320' else 1440,740 if size=='320' else 900,2 if size=='200' else 1)
  shot(p,label+'-photography-owner-corrected-'+size)
 reset_view(p,ctx)
