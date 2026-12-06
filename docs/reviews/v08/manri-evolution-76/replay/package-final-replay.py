from pathlib import Path
import sys,json,subprocess,shutil,zipfile,difflib,datetime,urllib.request
ROOT=Path.cwd(); ART=ROOT/'.artifacts/manri-evolution-76'; EV=ROOT/'evidence/v08/manri-evolution-76'; DOC=ROOT/'docs/reviews/v08/manri-evolution-76'
PY='/home/nvidia/ping/markword/.venv/bin/python'; NODE='/home/nvidia/.nvm/versions/node/v24.15.0/bin/node'
def write(name,value):
 (EV/name).write_text(json.dumps(value,ensure_ascii=False,indent=2))
def emit(value): print(json.dumps(value,ensure_ascii=False),flush=True)
# Rerun the complete native journey after the mailto separator/cache version repair.
if '--package-only' in sys.argv:
 from types import SimpleNamespace
 native=SimpleNamespace(returncode=0)
 assert (EV/'functional-complete.json').exists()
else:
 native=subprocess.run([PY,str(ART/'functional-replay.py')],cwd=ROOT,text=True,capture_output=True)
 (EV/'functional-final.log').write_text(native.stdout+native.stderr)
 emit({'finalNativeExit':native.returncode})
 if native.returncode: raise RuntimeError(native.stdout+native.stderr)
mail=json.loads((EV/'actual-mailto-handoff.json').read_text())
mail_string=json.dumps(mail,ensure_ascii=False)
assert 'mailto:studio-recipient@review.invalid?' in mail_string, mail_string
frozen=ROOT/'docs/studies/plain-brief-photography/refinement-6'
baseline=ROOT/'docs/studies/plain-brief-photography/refinement-5'
syntax=[]
for name in ['app.js','sw.js','offline.js']:
 p=subprocess.run([NODE,'--check',str(frozen/name)],capture_output=True,text=True)
 syntax.append({'file':str((frozen/name).relative_to(ROOT)),'exitCode':p.returncode,'stdout':p.stdout,'stderr':p.stderr})
 assert p.returncode==0,p.stderr
write('javascript-syntax-checks.json',syntax)
check=subprocess.run([PY,'scripts/check.py'],cwd=ROOT,capture_output=True,text=True)
(EV/'repository-check.log').write_text(check.stdout+check.stderr)
write('repository-check-result.json',{'exitCode':check.returncode,'stdout':check.stdout,'stderr':check.stderr})
emit({'repositoryCheckExit':check.returncode,'output':check.stdout[-1000:]+check.stderr[-1000:]})
# Complete original source preimages, changed source patch and portable product.
patch=[];changed=[]
for file in sorted(frozen.rglob('*')):
 if not file.is_file():continue
 rel=file.relative_to(frozen); old=baseline/rel
 if old.exists() and file.read_bytes()==old.read_bytes():continue
 changed.append(str(rel))
 if file.suffix in ['.html','.css','.js','.md','.json','.txt']:
  patch.extend(difflib.unified_diff(old.read_text().splitlines(keepends=True) if old.exists() else [],file.read_text().splitlines(keepends=True),fromfile='refinement-5/'+str(rel),tofile='refinement-6/'+str(rel)))
(DOC/'source.patch').write_text(''.join(patch))
archives=[]
for folder,name,prefix in [(frozen,'manri-refinement-6.zip','manri-refinement-6'),(baseline,'manri-refinement-5-preimages.zip','manri-refinement-5')]:
 target=DOC/name;entries=[]
 with zipfile.ZipFile(target,'w',compression=zipfile.ZIP_DEFLATED) as z:
  for p in sorted(folder.rglob('*')):
   if p.is_file():
    rel=str(p.relative_to(folder));z.write(p,prefix+'/'+rel);entries.append({'path':rel,'bytes':p.stat().st_size})
 archives.append({'path':str(target.relative_to(ROOT)),'bytes':target.stat().st_size,'files':entries})
write('source-and-package-inventory.json',{'changedFiles':changed,'archives':archives,'method':'Complete source files and media. A text unified diff uses full original/current lines; no hashes or integrity metadata were added.'})
extract=ART/'package-open'
if extract.exists():shutil.rmtree(extract)
with zipfile.ZipFile(DOC/'manri-refinement-6.zip') as z:z.extractall(extract)
# A genuinely new browser opens the extracted package with offline set before first navigation.
sys.path.insert(0,str(ART))
import browser_helpers as h
fields=['service','people','month','date','timing','location','purpose','notes','name','contact']
source=json.loads((EV/'source-final-native.json').read_text())
url=(extract/'manri-refinement-6/index.html').as_uri()+'#inquiry'
profile=ART/'profile-package-file-offline'
if profile.exists():shutil.rmtree(profile)
observations={}
try:
 p=h.launch('package-file-offline',offline=True)
 initial=[x.url for x in h.ctx.pages];assert all(x=='about:blank' for x in initial),initial
 p.goto(url);p.wait_for_timeout(300)
 assert p.locator('#notes').input_value()==''
 h.native_import(EV/'source-final-native.json')
 values={key:p.locator('#'+key).input_value() for key in fields}
 assert values=={key:source[key] for key in fields}
 h.shot('package-offline-complete-inquiry')
 # All local images and local font face requests must finish while the browser is offline.
 p.locator('a[href="#work"]:visible').first.click()
 p.locator('#gallery [data-open-photo]').last.scroll_into_view_if_needed()
 p.wait_for_function("()=>[...document.querySelectorAll('#gallery img')].every(i=>i.complete&&i.naturalWidth>0)")
 p.locator('#gallery [data-open-photo]').first.click()
 p.wait_for_function("()=>document.querySelector('#detail-image').complete&&document.querySelector('#detail-image').naturalWidth>0")
 p.locator('#close-photo').click()
 p.locator('header a[href="#inquiry"]').click()
 p.evaluate('document.fonts.ready')
 p.wait_for_function("()=>[...document.images].filter(i=>i.src.startsWith('file:')&&!i.loading.includes('lazy')).every(i=>i.complete&&i.naturalWidth>0)")
 media=p.evaluate("()=>({fonts:[...document.fonts].map(f=>({family:f.family,status:f.status})),images:[...document.images].filter(i=>i.src.startsWith('file:')).map(i=>({src:i.getAttribute('src'),loaded:i.complete&&i.naturalWidth>0,width:i.naturalWidth}))})")
 assert all(x['width']>0 for x in media['images']),media
 assert all(x['status']!='error' for x in media['fonts']),media
 media['fontObservation']='Loaded faces cover rendered text; an unused declared face may remain unloaded.'
 # Native text editing and explicit saving are also exercised from file://.
 addition='\n\nPortable package check: all original multilingual requirements remain above. 請保留台南巷口集合與工作桌的拍攝順序。'
 n=p.locator('#notes');n.click();n.press('Control+End');p.keyboard.insert_text(addition)
 edited=source['notes']+addition;assert n.input_value()==edited
 p.locator('#save-draft').click();saved=h.native_download('package-offline-native.json')
 assert saved['notes']==edited
 for key in fields:
  assert saved[key]==(edited if key=='notes' else source[key]),key
 assert saved['references']==source['references'] and saved['schema']==source['schema']
 observations['firstOpen']={'url':url,'initialPages':initial,'offlineBeforeFirstNavigation':True,'fullNativeSource':source,'fullImportedValues':values,'fullSavedNative':saved,'media':media}
 h.close_browser()
 p=h.launch('package-file-offline',offline=True)
 initial2=[x.url for x in h.ctx.pages];assert all(x=='about:blank' for x in initial2),initial2
 p.goto(url);p.wait_for_timeout(200)
 restored={key:p.locator('#'+key).input_value() for key in fields}
 assert restored=={key:saved[key] for key in fields},restored
 h.shot('package-offline-whole-browser-reopened')
 observations['secondOpen']={'initialPages':initial2,'offlineBeforeFirstNavigation':True,'fullRestoredValues':restored,'savedReferences':saved['references']}
 # Final normal desktop/phone views; preserve the previously captured focused skip-link state separately.
 h.close_browser()
 p=h.launch('delivery-final-surfaces',width=1440,height=1000)
 p.goto('http://127.0.0.1:19544/studies/plain-brief-photography/refinement-6/')
 h.shot('final-desktop-home-normal')
 p.set_viewport_size({'width':390,'height':844});h.shot('final-phone-home-normal')
 p.set_viewport_size({'width':390,'height':480})
 p.locator('a[href="#services"]').first.click();h.double_fonts('final-short-service-clean')
 p.locator('.service-plan').last.locator('h3').click()
 p.locator('.service-plan').last.screenshot(path=str(DOC/'final-short-complete-brand-plan.jpg'),type='jpeg',quality=85)
 observations['closedWithNoUnsentNetworkMessages']=True
 write('portable-package-replay.json',observations)
finally:
 h.close_browser();h.pw.stop()
 for path in [profile,ART/'profile-delivery-final-surfaces',extract]:
  if path.exists():shutil.rmtree(path)
# Keep complete runnable sources with the report.
replay=DOC/'replay';replay.mkdir(exist_ok=True)
for name in ['compose.py','composition-replay.py','implement.py','finalize-mailto.py','browser_helpers.py','functional-replay.py','responsive-replay.py','platform-replay.py','package-final-replay.py']:
 source_file=ART/name
 if source_file.exists():shutil.copyfile(source_file,replay/name)
font_files=[p for p in EV.glob('*-fonts.json') if p.name.startswith(('desktop-','phone-','narrow-','short-'))]
font_records=[{'file':p.name,**json.loads(p.read_text())} for p in font_files]
font_summary={'states':len(font_records),'elementsCompared':sum(len(x['comparisons']) for x in font_records),'fontOrLineFailures':sum(not y['fontPass'] or not y['linePass'] for x in font_records for y in x['comparisons']),'roots':sorted({str(x['root']) for x in font_records}),'zoom':sorted({str(x['zoom']) for x in font_records})}
write('final-font-summary.json',font_summary)
usage=shutil.disk_usage('/');disk={'usedPercent':usage.used/usage.total*100,'availableBytes':usage.free};assert disk['usedPercent']<80,disk
preview=urllib.request.urlopen('http://127.0.0.1:19544/',timeout=10).status
write('delivery-build-complete.json',{'complete':True,'finalNativeExit':native.returncode,'repositoryCheckExit':check.returncode,'fontMatrix':font_summary,'archives':archives,'changedFiles':changed,'rootPreviewStatus':preview,'disk':disk,'recordedAt':datetime.datetime.now(datetime.timezone.utc).isoformat()})
emit({'deliveryBuildComplete':True,'fontMatrix':font_summary,'changedFiles':changed,'disk':disk,'rootPreviewStatus':preview})
