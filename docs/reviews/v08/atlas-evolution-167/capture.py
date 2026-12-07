def capture(page,label,selector,viewports=None):
 out=[]
 for w,h in (viewports or [(1440,960),(390,844),(320,568),(390,480)]):
  for double in [False,True]:
   page.set_viewport_size({'width':w,'height':h});page.reload(wait_until='domcontentloaded');page.locator(selector).first.wait_for(state='visible');page.evaluate('document.fonts.ready');page.wait_for_timeout(350);page.evaluate('window.scrollTo(0,0)');page.mouse.move(0,0)
   if double:page.evaluate((D/'text200.js').read_text())
   page.wait_for_timeout(250)
   g=page.evaluate("""() => {const box=e=>{if(!e)return null;const r=e.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom}};return {rootFont:getComputedStyle(document.documentElement).fontSize,zoom:getComputedStyle(document.documentElement).zoom,viewport:{width:innerWidth,height:innerHeight},documentWidth:document.documentElement.scrollWidth,overflow:document.documentElement.scrollWidth-innerWidth,heading:box(document.querySelector('main h1')),date:box(document.querySelector('.today-heading .training-date')),tools:box(document.querySelector('.today-heading-actions')),hero:box(document.querySelector('.first-day-workout')),primary:box(document.querySelector('.first-day .primary')),firstSchedule:box(document.querySelector('.schedule-workout')),navigation:box(document.querySelector('.mobile-nav')),visibleOverflow:[...document.querySelectorAll('main *')].filter(e=>e instanceof HTMLElement&&e.checkVisibility()&&e.getBoundingClientRect().width&&e.getBoundingClientRect().right>innerWidth+.5).map(e=>({tag:e.tagName,class:e.className,text:e.textContent.slice(0,100),...box(e)}))}}""")
   audit=page.evaluate((D/'font-audit.js').read_text()) if double else None
   stem=f'{label}-{w}x{h}-{2 if double else 1}x'
   page.screenshot(path=str(E/'screenshots'/(stem+'.jpg')),type='jpeg',quality=88)
   (E/'raw'/(stem+'.json')).write_text(json.dumps({'geometry':g,'fontAudit':audit},ensure_ascii=False,indent=2)+'\n')
   out.append({'capture':stem,'geometry':g,'fontMismatches':len(audit['mismatches']) if audit else None,'fontUncovered':len(audit['uncovered']) if audit else None});print('CAPTURE',stem,'overflow',g['overflow'],'font',len(audit['mismatches']) if audit else None,len(audit['uncovered']) if audit else None,flush=True)
 (E/'raw'/(label+'-matrix.json')).write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n');return out
