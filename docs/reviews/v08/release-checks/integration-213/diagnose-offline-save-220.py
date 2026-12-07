from pathlib import Path
import json,shutil
R=Path('/home/nvidia/ping/productive-ui');E=R/'evidence/v08/release-checks/kanso-spacing-218'
source=(R/'docs/reviews/v08/release-checks/kanso-spacing-218/verify-native.py').read_text().split('try:\n assert shutil.disk_usage',1)[0].replace('exist_ok=False','exist_ok=True')
ns={};exec(compile(source,'save220-probe-setup','exec'),ns)
W=ns['W'];target=W/'probe220-profile';assert not target.exists()
shutil.copytree(W/'native-profile',target,ignore=shutil.ignore_patterns('Cache','Code Cache','GPUCache'))
pw=ns['sync_playwright']().start();ctx,page=ns['browser'](pw,'probe220');ctx.set_offline(True)
trace=[];page.on('console',lambda m:trace.append(json.loads(m.text[len('SAVE220:'):]))if m.text.startswith('SAVE220:')else None)
try:
 page.goto('http://127.0.0.1:24564/?view=home',wait_until='domcontentloaded');page.locator('[data-desk-note]').first.wait_for();ns['note'](page,ns['INTERVIEW'])
 page.evaluate("""() => {
  const snapshot = phase => {
   const el=document.querySelector('[contenteditable=true]'); const view=el?.pmViewDesc?.view;
   const pm=view?.state?.doc?.textContent ?? window.ProseMirror?.state?.doc?.textContent ?? null;
   console.log('SAVE220:'+JSON.stringify({phase,at:performance.now(),dom:el?.innerText,pm,viewKeys:el?.pmViewDesc?Object.keys(el.pmViewDesc):[],statuses:[...document.querySelectorAll('button')].map(b=>b.getAttribute('aria-label')||b.title||b.innerText).filter(t=>/儲存|同步|離線|saving|saved/i.test(t))}));
  };
  document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){snapshot('save-keydown-capture');queueMicrotask(()=>snapshot('save-keydown-microtask'));}},true);
  window.addEventListener('beforeunload',()=>snapshot('beforeunload'));
 }""")
 editor=page.locator('[contenteditable=true]').first;before=editor.inner_text();editor.click();page.keyboard.press('Control+End');page.keyboard.press('Enter')
 paragraph='Save probe 220: retain the final six characters after an immediate offline save and reload. END220.'
 page.keyboard.type(paragraph,delay=5);expected=editor.inner_text();page.keyboard.press('Control+s');page.reload(wait_until='domcontentloaded');editor.wait_for();first=editor.inner_text()
 try:page.wait_for_function('(expected)=>document.querySelector("[contenteditable=true]")?.innerText===expected',arg=expected,timeout=3000)
 except Exception:pass
 actual=editor.inner_text();result={'before':before,'expected':expected,'firstAfterReload':first,'afterReadiness':actual,'exact':actual==expected,'trace':trace}
 (E/'save220-state-probe.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
 print(json.dumps({'exact':result['exact'],'expectedChars':len(expected),'actualChars':len(actual),'trace':[{'phase':x['phase'],'domTail':(x.get('dom')or'')[-140:],'pmTail':(x.get('pm')or'')[-140:],'viewKeys':x['viewKeys'],'statuses':x['statuses']}for x in trace]},ensure_ascii=False))
finally:ctx.close();pw.stop()
