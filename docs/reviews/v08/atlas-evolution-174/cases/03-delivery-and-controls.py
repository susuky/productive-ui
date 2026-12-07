import re
exec((D/'capture.py').read_text(),globals())
before=launch('before',24376,R/'.artifacts/release-integration-171/dist-integrated-actual')
before.locator('main').wait_for()
after=launch('after',24377,W/'dist-delivery')
login(after,'Atlas 174 candidate')
results=[]
def fields(page,selector='main'):
 return page.locator(selector).evaluate_all("""els=>els.flatMap(root=>[...root.querySelectorAll('input,select,textarea')].filter(e=>e.getBoundingClientRect().width).map(e=>({tag:e.tagName,type:e.type,name:e.name,aria:e.getAttribute('aria-label'),value:e.value,checked:e.checked,disabled:e.disabled})))""")
def at(page,port,route,w,h,double,target):
 page.set_viewport_size({'width':w,'height':h})
 page.goto(f'http://127.0.0.1:{port}/#/'+route,wait_until='domcontentloaded')
 page.reload(wait_until='domcontentloaded');page.locator(target).first.wait_for();page.evaluate('document.fonts.ready');page.wait_for_timeout(250)
 if double:page.evaluate((D/'text200.js').read_text())
 page.wait_for_timeout(120)
def shot(page,stem,double):
 if double:page.evaluate((D/'text200.js').read_text())
 page.wait_for_timeout(100)
 data={'url':page.url,'fields':fields(page,'body'),'geometry':page.evaluate("()=>({width:innerWidth,height:innerHeight,rootFont:getComputedStyle(document.documentElement).fontSize,zoom:getComputedStyle(document.documentElement).zoom,documentWidth:document.documentElement.scrollWidth,scrollX,scrollY,active:{tag:document.activeElement.tagName,text:document.activeElement.textContent,aria:document.activeElement.getAttribute('aria-label')}})"),'fontAudit':page.evaluate((D/'font-audit.js').read_text()) if double else None}
 page.screenshot(path=str(E/'screenshots'/(stem+'.jpg')),type='jpeg',quality=88)
 (E/'raw'/(stem+'.json')).write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
 return data
def save_scale(page,value,double):
 select=page.locator('select[name=effortScale]');select.focus();page.keyboard.press('End' if value=='RIR' else 'Home');assert select.input_value()==value
 save=page.get_by_role('button',name='Save training settings',exact=True);save.click()
 page.wait_for_timeout(550);page.reload(wait_until='domcontentloaded');page.locator('select[name=effortScale]').wait_for()
 assert page.locator('select[name=effortScale]').input_value()==value
 if double:page.evaluate((D/'text200.js').read_text())
 return {'value':value,'saveActivations':1,'reloadValue':page.locator('select[name=effortScale]').input_value()}
for name,page,port in [('before',before,24376),('after',after,24377)]:
 page.set_default_timeout(10000)
 if name=='after':
  at(page,port,'train',1440,960,False,'.session-item')
  capture(page,'delivery-history','.session-item')
  at(page,port,'settings/preferences',1440,960,False,'.training-preferences')
  capture(page,'delivery-preferences','.training-preferences')
 for w,h,double in [(390,480,False),(390,480,True),(320,568,True),(1440,960,True)]:
  stem=f'{name}-controls-{w}x{h}-{2 if double else 1}x'
  at(page,port,'train',w,h,double,'.session-item')
  assert page.locator('.session-item').count()==6
  primary=page.locator('.training-heading-actions>.primary')
  copy=page.locator('.training-copy-last')
  initial={'heading':page.locator('.page-heading').bounding_box(),'add':primary.bounding_box(),'copy':copy.bounding_box(),'documentWidth':page.evaluate('document.documentElement.scrollWidth'),'sessionTexts':page.locator('.session-item').all_inner_texts()}
  copy.focus();page.keyboard.press('Tab')
  assert primary.evaluate('(e)=>e===document.activeElement')
  page.keyboard.press('Enter');page.locator('dialog[open]').wait_for()
  modal=shot(page,stem+'-add-dialog',double)
  page.keyboard.press('Escape');page.locator('dialog[open]').wait_for(state='hidden')
  page.locator('.session-item').first.click();page.locator('.workout-session-header').wait_for()
  session_fields=fields(page)
  page.locator('.session-back').click();page.locator('.session-item').nth(5).wait_for()
  assert page.locator('.session-item').count()==6
  at(page,port,'settings/preferences',w,h,double,'.training-preferences')
  values_before=fields(page)
  zones=page.get_by_role('button',name='Heart rate zones',exact=True)
  zones.focus();page.keyboard.press('Enter');page.locator('dialog[open]').wait_for()
  zone=shot(page,stem+'-zones-dialog',double)
  page.keyboard.press('Tab');page.keyboard.press('Escape');page.locator('dialog[open]').wait_for(state='hidden')
  scale=[save_scale(page,'RIR',double),save_scale(page,'RPE',double)]
  page.locator('.training-preferences').scroll_into_view_if_needed()
  saved=shot(page,stem+'-saved-rpe',double)
  results.append({'case':stem,'historyInitial':initial,'addDialogOpenedByEnter':True,'addDialogEscapeClosed':True,'sessionFields':session_fields,'preferencesBefore':values_before,'zoneFields':zone['fields'],'zoneEscapeClosed':True,'scale':scale,'savedFields':saved['fields']})
  (E/'raw'/'native-controls.json').write_text(json.dumps(results,ensure_ascii=False,indent=2)+'\n')
  print('CONTROLS',stem,'add/escape/zones/escape RIR first-save/reload RPE first-save/reload PASS',flush=True)
 # Preserve the exact displayed values through the two other affected submit controls.
 at(page,port,'settings/preferences',320,568,True,'.training-preferences')
 display=page.locator('select[name=locale]').locator('xpath=ancestor::form')
 display_before=fields(page,'form:has(select[name=locale])')
 page.get_by_role('button',name='Save display settings',exact=True).click();page.wait_for_timeout(500)
 page.reload(wait_until='domcontentloaded');page.locator('select[name=locale]').wait_for()
 display_after=fields(page,'form:has(select[name=locale])');assert display_before==display_after
 page.evaluate((D/'text200.js').read_text())
 sync=page.get_by_role('button',name='Save sync settings',exact=True)
 sync_before=sync.locator('xpath=ancestor::form').evaluate("root=>[...root.querySelectorAll('input')].map(e=>({type:e.type,value:e.value,checked:e.checked,disabled:e.disabled}))")
 sync.click();page.wait_for_timeout(500);page.reload(wait_until='domcontentloaded')
 page.get_by_role('button',name='Save sync settings',exact=True).wait_for()
 sync_after=page.get_by_role('button',name='Save sync settings',exact=True).locator('xpath=ancestor::form').evaluate("root=>[...root.querySelectorAll('input')].map(e=>({type:e.type,value:e.value,checked:e.checked,disabled:e.disabled}))")
 assert sync_before==sync_after
 page.evaluate((D/'text200.js').read_text());page.get_by_role('button',name='Save sync settings',exact=True).scroll_into_view_if_needed()
 shot(page,name+'-sync-saved-320x568-2x',True)
 (E/'raw'/(name+'-other-saves.json')).write_text(json.dumps({'display':{'before':display_before,'afterReload':display_after,'saveActivations':1},'healthSync':{'before':sync_before,'afterReload':sync_after,'saveActivations':1}},indent=2)+'\n')
 # Wait for the newest backup article; never select an older ready download.
 at(page,port,'settings/data',1440,960,False,'.backup-bundles')
 page.get_by_role('button',name='Create backup',exact=True).click()
 first=page.locator('.backup-bundles-list article').first
 for i in range(40):
  page.wait_for_timeout(300)
  if first.get_by_role('button',name='Download',exact=True).count() and '101 records' in first.inner_text():break
  page.get_by_role('button',name=re.compile('Refresh.*backup',re.I)).click()
 assert '101 records' in first.inner_text(),first.inner_text()
 with page.expect_download() as download:first.get_by_role('button',name='Download',exact=True).click()
 path=E/'native-exports'/(name+'-after-controls.atlas');download.value.save_as(path)
 (E/'raw'/(name+'-after-controls-export-ui.json')).write_text(json.dumps({'text':first.inner_text(),'path':str(path),'bytes':path.stat().st_size,'scripts':page.locator('script[src]').evaluate_all('(els)=>els.map(e=>e.src)')},indent=2)+'\n')
 print('NATIVE_FINAL',name,path.stat().st_size,flush=True)
print('DELIVERY_NATIVE_CONTROLS_COMPLETE',flush=True)
