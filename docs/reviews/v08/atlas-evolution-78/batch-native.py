#!/usr/bin/env python3
"""Full native archive journey on the selected composition; closes every owned process."""
from pathlib import Path
import json,shutil,subprocess,signal,os,importlib.util
ROOT=Path(__file__).resolve().parents[4];OWN=ROOT/'.artifacts/atlas-evolution-78';OUT=ROOT/'evidence/v08/atlas-evolution-78';DOC=ROOT/'docs/reviews/v08/atlas-evolution-78'
for script in ['refine-selected.py','refine-save.py']:subprocess.run(['python3',str(DOC/script)],cwd=ROOT,check=True)
spec=importlib.util.spec_from_file_location('native',DOC/'compare-native.py');native=importlib.util.module_from_spec(spec);spec.loader.exec_module(native)
archive=ROOT/'evidence/v08/atlas-evolution-67/originals/complete61-source.atlas';shutil.copy2(archive,OWN/'complete61-source.atlas');rows,_=native.read(archive);(OWN/'original-native.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2))
original=[json.loads(line) for line in (ROOT/'evidence/v08/atlas-cold-73/actions.jsonl').read_text().splitlines()];by_id={a['id']:a for a in original};actions=[]
def add(id,code):actions.append({'id':id,'code':code})
def reuse(id):
 code=by_id[id]['code'].replace('22873','23078').replace('22874','23079').replace('atlas73-source','atlas78-source').replace('atlas73-transfer','atlas78-transfer')
 code=code.replace("launch(false,path.join(own,'browser-transfer'))","launch(false,'browser-transfer')")
 if id=='set-edit-and-nutrition':
  needle="await page.getByRole('link',{name:'飲食與營養',exact:true}).click();"
  save="const urlBefore=page.url();await page.getByRole('button',{name:'儲存修改',exact:true}).click();await page.waitForTimeout(300);const saved={urlBefore,urlAfter:page.url(),value:await r.getByRole('textbox',{name:'第 2 組總重量 kg',exact:true}).inputValue(),status:await page.getByRole('status').allTextContents()};if(saved.urlAfter!==urlBefore||saved.value!=='45')throw Error('Save lost the editor context');fs.writeFileSync(path.join(out,'save-keeps-context.json'),JSON.stringify(saved,null,2));"
  code=code.replace(needle,save+needle)
 if id=='transfer-fresh-profile-login':code="await runtime('transfer-empty',23079,path.join(own,'dist-candidate'));"+code
 add(id,code)
add('affected-tests',"return await command(['node','--experimental-transform-types','--test','tests/meal-totals.test.ts','tests/training-save-planned.test.ts','tests/training-logging.test.ts','tests/training-batch-entry.test.ts','tests/overview-reading.test.ts'],'affected-tests.log')")
add('typecheck-selected',"return await command(['npm','run','typecheck'],'typecheck-selected.log')")
add('build-selected',"return await thinBuild('dist-candidate')")
add('source-start',"await runtime('source-empty',23078,path.join(own,'dist-candidate'));return await launch(false)")
for item in original[:9]:
 reuse(item['id'])
 if item['id']=='login-source':add('first-use-matrix',"const result=[];for(const vp of [{width:1440,height:960},{width:320,height:780},{width:390,height:480},{width:390,height:844}])for(const scale of [1,2]){await page.setViewportSize(vp);await page.reload({waitUntil:'networkidle'});await page.evaluate(()=>window.scrollTo(0,0));const fonts=scale===2?await fonts2x():null;await take('first-use-'+vp.width+'x'+vp.height+'-'+scale+'x');result.push({viewport:vp,scale,fonts});}fs.writeFileSync(path.join(out,'first-use-matrix.json'),JSON.stringify(result,null,2));await page.setViewportSize({width:1440,height:960});await page.reload({waitUntil:'networkidle'});return {states:result.length}")
for item in original[9:21]:reuse(item['id'])
add('layout-matrix',"return await eval(fs.readFileSync(path.join(docs,'layout-matrix.js'),'utf8'))")
for id in ['short-2x-real-action','short-2x-session-action']:reuse(id)
add('short-numeric-save',"await page.setViewportSize({width:390,height:480});await page.goto('http://127.0.0.1:23078/#/train?session=6c77ee14-0170-4a21-b7b0-954a2e000c1b');await page.reload({waitUntil:'networkidle'});const r=page.getByRole('region',{name:'槓鈴深蹲記組',exact:true}),input=r.getByRole('textbox',{name:'第 2 組總重量 kg',exact:true});await input.fill('46');await input.press('Tab');await page.waitForTimeout(200);const fonts=await fonts2x();await input.click();await input.press('Control+a');await page.keyboard.insertText('46.5');const changed=await input.inputValue();await input.press('Control+z');const undone=await input.inputValue();await input.press('Control+Shift+z');const redone=await input.inputValue();await input.press('Control+a');await page.keyboard.insertText('45');await input.press('Tab');const save=page.getByRole('button',{name:'儲存修改',exact:true});const before={inputFont:await input.evaluate(e=>getComputedStyle(e).fontSize),saveFont:await save.evaluate(e=>getComputedStyle(e).fontSize),saveRect:await save.boundingBox()};await take('short-numeric-pending');await save.click();await page.waitForTimeout(250);const result={changed,undone,redone,undoExact:undone==='46',redoExact:redone==='46.5',before,url:page.url(),finalValue:await input.inputValue(),focus:await page.evaluate(()=>({className:document.activeElement.className,text:document.activeElement.textContent})),fonts};if(result.finalValue!=='45'||!result.undoExact||!result.redoExact)throw Error('Native number history or Save mismatch');await take('short-numeric-saved');fs.writeFileSync(path.join(out,'short-numeric-save.json'),JSON.stringify(result,null,2));return {changed,undone,redone,before,finalValue:result.finalValue,focus:result.focus}")
add('native-local-boundaries',"await page.setViewportSize({width:320,height:780});await page.reload({waitUntil:'networkidle'});await fonts2x();const r=page.getByRole('region',{name:'槓鈴深蹲記組',exact:true});const select=r.getByRole('combobox',{name:'第 2 組 RPE',exact:true});await select.scrollIntoViewIfNeeded();await take('final-rpe-7_5');const rpe={value:await select.inputValue(),font:await select.evaluate(e=>getComputedStyle(e).fontSize),appearance:await select.evaluate(e=>getComputedStyle(e).appearance),rect:await select.boundingBox()};await page.setViewportSize({width:390,height:844});await page.goto('http://127.0.0.1:23078/#/nutrition');await page.reload({waitUntil:'networkidle'});await fonts2x();const date=page.getByLabel('日期',{exact:true});await date.click();await page.keyboard.press('ArrowRight');await take('final-native-date-focus');const dateState={value:await date.inputValue(),appearance:await date.evaluate(e=>getComputedStyle(e).appearance),font:await date.evaluate(e=>getComputedStyle(e).fontSize),rect:await date.boundingBox()};fs.writeFileSync(path.join(out,'native-boundaries.json'),JSON.stringify({rpe,date:dateState},null,2));return {rpe,date:dateState}")
reuse('source-final-export');reuse('transfer-fresh-profile-login');reuse('transfer-full-native-ui-check');reuse('transfer-native-export')
payload='\n'.join(json.dumps(a,ensure_ascii=False) for a in actions)+'\n'+json.dumps({'close':True})+'\n';(OUT/'batch-native-input.jsonl').write_text(payload)
p=subprocess.Popen(['node',str(DOC/'worker.cjs')],cwd=ROOT,stdin=subprocess.PIPE,stdout=subprocess.PIPE,stderr=subprocess.PIPE,text=True,start_new_session=True)
try:stdout,stderr=p.communicate(payload,timeout=900)
except BaseException:
 os.killpg(p.pid,signal.SIGTERM);stdout,stderr=p.communicate(timeout=20);(OUT/'batch-native-output.jsonl').write_text(stdout);(OUT/'batch-native-stderr.log').write_text(stderr);raise
finally:
 if p.poll() is None:os.killpg(p.pid,signal.SIGTERM);p.wait(timeout=20)
(OUT/'batch-native-output.jsonl').write_text(stdout);(OUT/'batch-native-stderr.log').write_text(stderr)
results=[json.loads(x) for x in stdout.splitlines() if x.startswith('{')];failed=[x for x in results if x.get('ok') is False];commands=[x for x in results if isinstance(x.get('result'),dict) and x['result'].get('code',0)!=0];report={'exit':p.returncode,'actions':len(actions),'completed':len([x for x in results if 'id'in x]),'failures':failed,'commandFailures':commands,'closed':results[-1] if results else None,'comparisons':[]}
for name,a,b in [('compare-first-import.json',OWN/'original-native.json',OUT/'source-imported.atlas'),('compare-source-final.json',OWN/'expected-final-native.json',OUT/'source-final.atlas'),('compare-transfer-final.json',OUT/'source-final.atlas',OUT/'transfer-final.atlas')]:
 if not a.exists() or not b.exists():report['comparisons'].append({'file':name,'missingInput':True});continue
 comparison=native.run(a,b);(OUT/name).write_text(json.dumps(comparison,ensure_ascii=False,indent=2));report['comparisons'].append({k:comparison[k] for k in ['actualRecordCount','actualRelationshipCount','comparedLeafFields','substantiveDifferenceCount','metadataDifferenceCount','relationshipDifferences']})
(OUT/'batch-native-result.json').write_text(json.dumps(report,ensure_ascii=False,indent=2));print(json.dumps(report,ensure_ascii=False))
raise SystemExit(1 if failed or commands or p.returncode or any(c.get('substantiveDifferenceCount',1) or c.get('relationshipDifferences') for c in report['comparisons']) else 0)
