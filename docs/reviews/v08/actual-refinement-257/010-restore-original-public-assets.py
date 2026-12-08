from pathlib import Path
import shutil,json,subprocess,difflib
R=Path('/home/nvidia/ping/productive-ui');W=R/'.artifacts/actual-refinement-257';S=W/'atlas-source';D=R/'docs/reviews/v08/actual-refinement-257';E=R/'evidence/v08/actual-refinement-257'
public=S/'apps/web/public';public.mkdir(parents=True,exist_ok=True)
thin=W/'public-small';thin.mkdir(exist_ok=True)
added=[]
for name in ['icon.svg','manifest.webmanifest','reminders-sw.js']:
 source=W/'baseline-dist'/name
 assert source.is_file()
 shutil.copyfile(source,public/name);shutil.copyfile(source,thin/name)
 target=E/'overlay/apps/web/public'/name;target.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(source,target)
 added.append({'path':'apps/web/public/'+name,'preimageExists':False,'originalFrozenFile':str(source.resolve()),'bytes':source.stat().st_size})
(public/'exercise-media').symlink_to((W/'baseline-dist/exercise-media').resolve(),target_is_directory=True)
(D/'vite-private.config.ts').write_text("import base from '/home/nvidia/ping/productive-ui/.artifacts/actual-refinement-257/atlas-source/apps/web/vite.config.ts';\nexport default { ...base, cacheDir: '/home/nvidia/ping/productive-ui/.artifacts/actual-refinement-257/vite-cache', publicDir: '/home/nvidia/ping/productive-ui/.artifacts/actual-refinement-257/public-small' };\n")
for name in ['build.log','build-result.json']: shutil.copyfile(E/name,E/('build-attempt-1-'+name))
(E/'public-assets-restoration.json').write_text(json.dumps({'smallOriginalAssets':added,'sourceMediaLink':str(public/'exercise-media'),'sharedMediaTarget':str((public/'exercise-media').resolve()),'mediaBytes':1041328346,'buildUsesThinPublicAssets':True,'initialCandidateScreenshotsRetained':True},indent=2))
result=subprocess.run(['python3',str(D/'007-build-private-candidate.py')])
if result.returncode: raise SystemExit(result.returncode)
(W/'atlas-dist/exercise-media').symlink_to((W/'baseline-dist/exercise-media').resolve(),target_is_directory=True)
print('Original static assets restored; candidate media links to immutable Productive UI baseline.')
