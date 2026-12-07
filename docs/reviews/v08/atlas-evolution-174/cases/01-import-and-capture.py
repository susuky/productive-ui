import re,runpy
exec((D/'capture.py').read_text(),globals())
archive=R/'evidence/v08/atlas-cold-161/native-exports/offline-complete.atlas'
before=launch('before',24376,R/'.artifacts/release-integration-171/dist-integrated-actual');login(before,'Atlas 174 baseline')
after=launch('after',24377,W/'dist-candidate1');login(after,'Atlas 174 candidate')
for name,page,port in [('before',before,24376),('after',after,24377)]:
 page.set_default_timeout(10000);page.goto(f'http://127.0.0.1:{port}/#/settings/data');page.get_by_text('Restore from complete backup',exact=True).click();page.locator('input[type=file][accept^=".atlas"]').set_input_files(str(archive));page.get_by_role('button',name='Confirm or resume restore',exact=True).click();page.wait_for_timeout(1200)
 page.goto(f'http://127.0.0.1:{port}/#/train');page.locator('.session-item').nth(5).wait_for();assert page.locator('.session-item').count()==6
 capture(page,name+'-history','.session-item')
 page.goto(f'http://127.0.0.1:{port}/#/settings/preferences');page.locator('.training-preferences').wait_for();capture(page,name+'-preferences','.training-preferences')
 print('IMPORTED_AND_CAPTURED',name,flush=True)
