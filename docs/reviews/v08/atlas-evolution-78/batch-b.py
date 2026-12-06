#!/usr/bin/env python3
from pathlib import Path
import json,shutil,subprocess,signal,os
ROOT=Path(__file__).resolve().parents[4];OWN=ROOT/'.artifacts/atlas-evolution-78';OUT=ROOT/'evidence/v08/atlas-evolution-78';DOC=ROOT/'docs/reviews/v08/atlas-evolution-78'
subprocess.run(['python3',str(DOC/'implement-b2.py')],cwd=ROOT,check=True)
shutil.copy2(ROOT/'evidence/v08/atlas-evolution-67/originals/complete61-source.atlas',OWN/'complete61-source.atlas')
actions=[]
def add(id,code):actions.append({'id':id,'code':code})
add('typecheck',"return await command(['npm','run','typecheck'],'typecheck-after-setup.log')")
original=[json.loads(line) for line in (ROOT/'evidence/v08/atlas-cold-73/actions.jsonl').read_text().splitlines()]
add('build-b',"return await thinBuild('dist-composition-b')")
for label,port,dist in [('b',23078,OWN/'dist-composition-b')]:
 add(label+'-start',f"await runtime('{label}-empty',{port},{json.dumps(str(dist))});return await launch(false,'browser-{label}')")
 for item in original[:9]:
  code=item['code'].replace('22873',str(port)).replace('atlas73-source','atlas78-'+label).replace('source-empty/local-development-access.json',label+'-empty/local-development-access.json').replace('source-imported.atlas',label+'-imported.atlas').replace("take('","take('"+label+'-')
  add(label+'-'+item['id'],code)
 add(label+'-composition',"const captures=[];for(const vp of [{width:1440,height:960},{width:390,height:844},{width:320,height:780}]){await page.setViewportSize(vp);await page.goto('http://127.0.0.1:"+str(port)+"/#/overview');await page.reload({waitUntil:'networkidle'});await page.evaluate(()=>window.scrollTo(0,0));await page.waitForTimeout(300);const name='composition-"+label+"-'+vp.width;await take(name);captures.push({name,blocks:await page.locator('[data-overview-block]').evaluateAll(els=>els.map(e=>({id:e.dataset.overviewBlock,rect:e.getBoundingClientRect().toJSON()})))});}fs.writeFileSync(path.join(out,'composition-"+label+"-geometry.json'),JSON.stringify(captures,null,2));return captures")
 add(label+'-boundaries',"const states=[{vp:{width:1440,height:960},route:'overview',name:'brand'},{vp:{width:320,height:780},route:'overview',name:'long-title'},{vp:{width:320,height:780},route:'train?session=6c77ee14-0170-4a21-b7b0-954a2e000c1b',name:'rpe'},{vp:{width:390,height:844},route:'nutrition',name:'date'}];const results=[];for(const s of states){await page.setViewportSize(s.vp);await page.goto('http://127.0.0.1:"+str(port)+"/#/'+s.route);await page.reload({waitUntil:'networkidle'});await page.evaluate(()=>window.scrollTo(0,0));const fonts=await fonts2x();await page.waitForTimeout(250);await take('boundary-"+label+"-'+s.name);results.push({name:s.name,fonts,controls:await page.locator('select,input[type=date]').evaluateAll(els=>els.map(e=>({type:e.type,value:e.value,font:getComputedStyle(e).fontSize,appearance:getComputedStyle(e).appearance,rect:e.getBoundingClientRect().toJSON()})))});}fs.writeFileSync(path.join(out,'boundary-"+label+".json'),JSON.stringify(results,null,2));return {states:results.length}")
 add(label+'-expanded-values',"await page.setViewportSize({width:320,height:780});await page.goto('http://127.0.0.1:23078/#/train?session=6c77ee14-0170-4a21-b7b0-954a2e000c1b');await page.reload({waitUntil:'networkidle'});await fonts2x();const select=page.getByRole('region',{name:'槓鈴深蹲記組',exact:true}).getByRole('combobox',{name:'第 2 組 RPE',exact:true});await select.scrollIntoViewIfNeeded();await take('b-rpe-7_5-native');const rpe={value:await select.inputValue(),rect:await select.boundingBox(),font:await select.evaluate(el=>getComputedStyle(el).fontSize)};await page.goto('http://127.0.0.1:23078/#/overview');await page.reload({waitUntil:'networkidle'});await fonts2x();await page.locator('.today-workout-name>summary').click();await take('b-long-title-expanded');const title=await page.locator('.today-workout-name h2').textContent();await page.locator('.today-recorded-sets>summary').click();await take('b-six-set-preview-expanded');return {rpe,title,preview:await page.locator('.today-workout-preview').innerText()}")
 add(label+'-close',"await context.close();context=null;return await stopRuntime('"+label+"-empty')")
payload='\n'.join(json.dumps(a,ensure_ascii=False) for a in actions)+'\n'+json.dumps({'close':True})+'\n'
(OUT/'batch-b-input.jsonl').write_text(payload)
p=subprocess.Popen(['node',str(DOC/'worker.cjs')],cwd=ROOT,stdin=subprocess.PIPE,stdout=subprocess.PIPE,stderr=subprocess.PIPE,text=True,start_new_session=True)
try:
 stdout,stderr=p.communicate(payload,timeout=900)
except BaseException:
 os.killpg(p.pid,signal.SIGTERM);stdout,stderr=p.communicate(timeout=20);raise
finally:
 if p.poll() is None:os.killpg(p.pid,signal.SIGTERM);p.wait(timeout=20)
(OUT/'batch-b-output.jsonl').write_text(stdout);(OUT/'batch-b-stderr.log').write_text(stderr)
results=[json.loads(x) for x in stdout.splitlines() if x.startswith('{')];failed=[x for x in results if x.get('ok') is False];report={'exit':p.returncode,'actions':len(actions),'completed':len([x for x in results if 'id'in x]),'failures':failed,'closed':results[-1] if results else None}
(OUT/'batch-b-result.json').write_text(json.dumps(report,ensure_ascii=False,indent=2));print(json.dumps(report,ensure_ascii=False))
raise SystemExit(1 if failed or p.returncode else 0)
