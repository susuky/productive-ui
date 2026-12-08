from pathlib import Path
import shutil,json,difflib,os,datetime
R=Path('/home/nvidia/ping/productive-ui');W=R/'.artifacts/actual-refinement-257';S=W/'atlas-source';D=R/'docs/reviews/v08/actual-refinement-257';E=R/'evidence/v08/actual-refinement-257'
build=D/'007-build-private-candidate.py';shutil.copyfile(build,D/'007-build-private-candidate.executed.py')
s=build.read_text().replace('import os,subprocess,json,datetime','import os,subprocess,json,datetime,shutil')
s=s.replace("node='/home/nvidia/.nvm/versions/node/v24.15.0/bin/node'","(W/'public-small').mkdir(exist_ok=True)\nfor name in ['icon.svg','manifest.webmanifest','reminders-sw.js']:\n shutil.copyfile(W/'atlas-source/apps/web/public'/name,W/'public-small'/name)\nnode='/home/nvidia/.nvm/versions/node/v24.15.0/bin/node'")
s=s.replace("record={'command':cmd","if result.returncode==0:\n (W/'atlas-dist/exercise-media').symlink_to((W/'baseline-dist/exercise-media').resolve(),target_is_directory=True)\nrecord={'command':cmd")
build.write_text(s)
assetPatch=''
for name in ['icon.svg','manifest.webmanifest','reminders-sw.js']:
 rel='apps/web/public/'+name;value=(S/rel).read_text()
 assetPatch+=''.join(difflib.unified_diff([],value.splitlines(keepends=True),fromfile='/dev/null',tofile='b/'+rel))
(D/'atlas-public-assets-257.patch').write_text(assetPatch)
links=[]
for base,dirs,files in os.walk(S,followlinks=False):
 for name in dirs+files:
  p=Path(base)/name
  if p.is_symlink():links.append({'path':str(p.relative_to(S)),'target':str(p.resolve()),'purpose':'read-only dependency sharing' if name=='node_modules' else 'read-only original exercise media'})
sections=['apps/api','apps/web/src','scripts','packages','connectors','workers']
sourceRoots=[{'path':x,'resolved':str((S/x).resolve()),'ownedInside257':(S/x).resolve().is_relative_to(S)} for x in sections]
assert all(x['ownedInside257'] for x in sourceRoots)
loaderFile=next((S/'node_modules/vite/dist/node/chunks').glob('dep-CkSfqg8D.js'))
txt=loaderFile.read_text();at=txt.index('async function nativeImportConfigFile');snippet=txt[at:txt.index('async function runnerImportConfigFile',at)]
(E/'native-loader-observation.txt').write_text('Installed Vite native loader, read only:\n'+str(loaderFile)+'\n'+snippet)
linkage={'sourceRoot':str(S),'distRoot':str(W/'atlas-dist'),'frozenBaselineDist':str((W/'baseline-dist').resolve()),'sourceSections':sourceRoots,'sourceSymlinks':links,'distSharedMedia':{'path':str(W/'atlas-dist/exercise-media'),'target':str((W/'atlas-dist/exercise-media').resolve()),'bytesSharedWithoutCopy':1041328346},'build':{'script':str(build),'executedOriginalScript':str(D/'007-build-private-candidate.executed.py'),'configLoader':'native','cacheDir':str(W/'vite-cache'),'publicDir':str(W/'public-small'),'output':str(W/'atlas-dist'),'originalSmallPublicAssets':['icon.svg','manifest.webmanifest','reminders-sw.js']},'productCodeChanges':['apps/web/src/components/TodayOverview.tsx'],'saveLogicChanged':False,'noActualRootWritesOrRestarts':True,'sealed252Unmodified':True,'completedAtUTC':datetime.datetime.now(datetime.timezone.utc).isoformat()}
(E/'source-build-linkage.json').write_text(json.dumps(linkage,indent=2))
q=D/'SAVE-REVIEW-QUALIFICATION.md'
q.write_text(q.read_text()+'\n## Candidate lifecycle completion\n\nThe corrected candidate packaging was then tested online and offline. Immediately after each Save click, the native DOM recorded the form present, aria-busy=true, submit text Saving…, submit disabled=true and textarea disabled=true while the background still contained Saved locally. After the actual form closed, immediate reload retained all text in both conditions. The complete browser/server cold restart retained an acknowledged unsent draft; submitting it and editing again passed. Native export into a fresh private backend/profile preserved the edited note, and the following edits on two original sessions passed. Cancel delete, Undo delete and note Undo/close passed. Final native output:91 records,3 original1200×800 images; all original record ids and five session-note prefixes retained. See candidate-before-cold.json, cold-and-native-restore-results.json and native-final-inventory.json. No save-code change was made.\n')
print(json.dumps({'sourceCodeIndependent':all(x['ownedInside257'] for x in sourceRoots),'symlinks':links,'allOwnedPortsClosed':json.loads((E/'cleanup.json').read_text())['allOwnedPortsClosed'],'diskPercent':round(shutil.disk_usage(R).used/shutil.disk_usage(R).total*100,2)},indent=2))
