# Requires the isolated pages qBefore (live157) and qShell (final171).
session_id='ae818f33-af9b-4e96-88b0-0ea4d3e9d1be'
comparison=[]
for stage,page,port,build in [('before',qBefore,24370,W157/'dist-integrated-actual'),('after',qShell,24371,W171/'dist-frozen-layout')]:
 for width,height,double in [(1440,960,False),(1440,960,True),(390,480,False),(390,480,True),(320,568,True)]:
  page.set_viewport_size({'width':width,'height':height})
  page.goto(f'http://127.0.0.1:{port}/#/train?session={session_id}',wait_until='domcontentloaded')
  page.reload(wait_until='domcontentloaded');page.locator('input[name=weight]').first.wait_for();page.evaluate('document.fonts.ready');page.wait_for_timeout(250)
  if double:page.evaluate((D174/'text200.js').read_text())
  page.evaluate('window.scrollTo(0,0)');page.mouse.move(0,0);page.wait_for_timeout(150)
  geometry=page.evaluate("""() => {const box=e=>e?.getBoundingClientRect().toJSON()||null;return {viewport:{width:innerWidth,height:innerHeight},rootFont:getComputedStyle(document.documentElement).fontSize,zoom:getComputedStyle(document.documentElement).zoom,overflow:document.documentElement.scrollWidth-innerWidth,firstMetric:box(document.querySelector('input[name=weight]')),header:box(document.querySelector('.workout-session-header')),fields:[...document.querySelectorAll('main input,main select,main textarea')].map(e=>({tag:e.tagName,name:e.name,type:e.type,value:e.value})),scripts:[...document.querySelectorAll('script[src]')].map(e=>e.getAttribute('src'))}}""")
  audit=page.evaluate((D174/'font-audit.js').read_text()) if double else None
  label=f'{stage}-session-{width}x{height}-{2 if double else 1}x'
  page.screenshot(path=str(EF/'screenshots'/(label+'.jpg')),type='jpeg',quality=88)
  write_json(EF/'raw'/(label+'.json'),{'geometry':geometry,'fontAudit':audit})
  expected=BeautifulSoup((build/'index.html').read_text(),'html.parser').select_one('script[type="module"][src]')['src']
  assert expected in geometry['scripts']
  if audit:assert not audit['mismatches'] and not audit['uncovered']
  if stage=='after':assert geometry['overflow']<=0
  row={'stage':stage,'case':label,'width':width,'height':height,'textScale':2 if double else 1,'firstMetricY':geometry['firstMetric']['y'],'overflow':geometry['overflow'],'fontMismatches':len(audit['mismatches']) if audit else None,'fontUncovered':len(audit['uncovered']) if audit else None}
  comparison.append(row);print('MATCHED_VIEW',row,flush=True)
write_json(EF/'matched-layout.json',comparison)
print('MATCHED_LAYOUT_COMPLETE',len(comparison),flush=True)
