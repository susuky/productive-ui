"""Replay Atlas167 native UI evidence in owned fresh runtimes. No actual source writes."""
from pathlib import Path
import argparse,datetime,re,runpy,shutil,json,time
parser=argparse.ArgumentParser();parser.add_argument('--numeric',action='store_true');args=parser.parse_args()
root=Path('/home/nvidia/ping/productive-ui');docs=root/'docs/reviews/v08/atlas-evolution-167'
exec((docs/'driver.py').read_text().split("print('READY atlas167'")[0],globals())
workspace=W;stamp=datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%d-%H%M%S')
W=workspace/('replay-'+stamp);W.mkdir();E=E/('replay-'+stamp)
for part in ['raw','screenshots','native-exports','native-data']:(E/part).mkdir(parents=True,exist_ok=True)
exec((D/'capture.py').read_text(),globals())
archive=R/'evidence/v08/atlas-cold-161/native-exports/offline-complete.atlas'
compare=runpy.run_path(str(D/'native_compare.py'))['compare']
def restore(page):
 page.goto(page.url.split('#')[0]+'#/settings/data');page.get_by_text('Restore from complete backup',exact=True).click()
 page.locator('input[type=file][accept^=".atlas"]').set_input_files(str(archive))
 page.get_by_role('button',name='Confirm or resume restore',exact=True).click()
 page.wait_for_timeout(1000)
def export(page,name):
 page.goto(page.url.split('#')[0]+'#/settings/data');page.get_by_role('button',name='Create backup',exact=True).click()
 for _ in range(30):
  if page.get_by_role('button',name='Download',exact=True).count():break
  page.get_by_role('button',name='Refresh backups',exact=True).click();page.wait_for_timeout(500)
 with page.expect_download() as dl:page.get_by_role('button',name='Download',exact=True).first.click()
 out=E/'native-exports'/(name+'.atlas');dl.value.save_as(str(out));result=compare(archive,out)
 (E/'raw'/(name+'-complete-native-diff.json')).write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
 assert len(result['records'])==99
 assert all(re.fullmatch(r'\$\[0\]\.value\.ownerId|\$\[\d+\]\.value\.userId',x['path']) for x in result['records'])
 assert all(x['bytesEqual'] and not x['metadataDifferences'] for x in result['media'])
try:
 before=launch('before',24356,R/'.artifacts/atlas-evolution-166/dist-current');login(before,'Atlas167 replay before')
 if args.numeric:
  restore(before);exec((D/'numeric-diagnostic.py').read_text(),globals())
 else:
  after=launch('after',24357,workspace/'dist-delivery');login(after,'Atlas167 replay after')
  for name,page in [('before',before),('after',after)]:
   capture(page,name+'-empty','.first-day-workout')
   page.goto(page.url.split('#')[0]+'#/train');page.get_by_role('button',name=re.compile('^Exercises')).click();page.get_by_role('searchbox').fill('Chest-supported dumbbell row')
   page.screenshot(path=str(E/'screenshots'/(name+'-exact-search.jpg')))
   restore(page);export(page,name)
   page.goto(page.url.split('#')[0]+'#/plans?view=schedule');page.locator('.schedule-workout').first.wait_for();capture(page,name+'-calendar','.schedule-workout',[(1440,960),(390,480),(320,568)])
finally:
 cleanup()
 for native in W.glob('runtime-*'):
  shutil.copytree(native,E/'native-data'/native.name)
 for profile in W.glob('profile-*'):shutil.rmtree(profile)
 for native in W.glob('runtime-*'):shutil.rmtree(native)
 print('Replay evidence:',E)
