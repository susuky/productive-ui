import re
exec((D/'capture.py').read_text(),globals())
before=launch('before',24376,R/'.artifacts/release-integration-171/dist-integrated-actual')
before.locator('main').wait_for()
after=launch('after',24377,W/'dist-candidate2')
login(after,'Atlas 174 candidate')
loaded={}
for name,page,port in [('before',before,24376),('after',after,24377)]:
 page.set_default_timeout(10000)
 page.goto(f'http://127.0.0.1:{port}/#/train',wait_until='domcontentloaded');page.locator('.session-item').nth(5).wait_for();assert page.locator('.session-item').count()==6
 loaded[name]=page.locator('script[src]').evaluate_all('(els)=>els.map(e=>e.src)')
 if name=='after':
  capture(page,'final-history','.session-item')
  page.goto(f'http://127.0.0.1:{port}/#/settings/preferences',wait_until='domcontentloaded');page.locator('.training-preferences').wait_for()
  capture(page,'final-preferences','.training-preferences')
 page.set_viewport_size({'width':1440,'height':960});page.goto(f'http://127.0.0.1:{port}/#/settings/data',wait_until='domcontentloaded');page.reload(wait_until='domcontentloaded')
 page.get_by_role('button',name='Create backup',exact=True).click()
 for i in range(30):
  page.wait_for_timeout(400)
  if page.locator('.backup-bundles-list').get_by_role('button',name='Download',exact=True).count():break
  page.get_by_role('button',name=re.compile('Refresh.*backup',re.I)).click()
 with page.expect_download() as download:
  page.locator('.backup-bundles-list').get_by_role('button',name='Download',exact=True).first.click()
 path=E/'native-exports'/(name+'-restored.atlas');download.value.save_as(path)
 (E/'raw'/(name+'-native-export-ui.json')).write_text(json.dumps({'text':page.locator('.backup-bundles-list').inner_text(),'file':str(path),'bytes':path.stat().st_size},indent=2)+'\n')
 print('NATIVE_EXPORTED',name,path.stat().st_size,flush=True)
(E/'raw'/'final-loaded-scripts.json').write_text(json.dumps(loaded,indent=2)+'\n')
