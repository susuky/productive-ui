export default async function(s){
 const file=s.path.join(s.source,'src/components/MarkdownEditor.css'),before=await s.fs.readFile(file,'utf8');
 const old='.block-formatting:focus-within, .formatting-more[data-open="true"])) .block-formatting { display: none; }';
 const next='.block-formatting:focus-within, .formatting-more[data-open="true"], .block-formatting [aria-haspopup="menu"][aria-expanded="true"])) .block-formatting { display: none; }';
 if(before.split(old).length!==2)throw Error('Expected one native toolbar hide owner');await s.fs.writeFile(file,before.replace(old,next));
 await s.record('32-native-focus-owner-change.json',{file:'src/components/MarkdownEditor.css',oldText:old,newText:next,reason:'Keep the existing trigger focusable while its own portal menu is expanded; existing dismiss restores focus before closing.'});
 const build=await s.runChild('32-build',['npm','run','build','--','--outDir',s.dist],s.source);if(build.code!==0)throw Error('Normal application build failed');
 const p=s.candidatePage;s.page=p;await p.setViewportSize({width:320,height:568});await p.goto(s.noteUrl);await p.getByRole('textbox',{name:'筆記內容',exact:true}).waitFor();
 const labels=p.locator('.bn-editor .kanso-check-target');const hits=[];
 for(let i=0;i<await labels.count();i++){
  const label=labels.nth(i),box=label.locator('input');await label.scrollIntoViewIfNeeded();const original=await box.isChecked(),rect=await label.boundingBox(),inputRect=await box.boundingBox();
  await label.click({position:{x:2,y:2}});const changed=await box.isChecked();await label.click({position:{x:2,y:2}});const restored=await box.isChecked();hits.push({label:await box.getAttribute('aria-label'),rect,inputRect,edgePoint:{x:rect.x+2,y:rect.y+2},original,changed,restored,passesActualLabelTarget:rect.width>=24&&rect.height>=24&&changed!==original&&restored===original});
 }
 await s.record('32-native-checkbox-hit-targets.json',{method:'Clicked the original native label 2px from its top-left, outside the painted input, then restored the original checked state.',hits});if(hits.some(h=>!h.passesActualLabelTarget))throw Error('Associated checkbox label did not respond at its actual edge');
 const keyboard=[];
 for(const[name,selector]of[['insert','.writing-insert-trigger'],['block','.mobile-block-trigger']]){
  await p.getByRole('textbox',{name:'筆記內容',exact:true}).click();await p.keyboard.press('Control+End');const trigger=p.locator(selector);await trigger.focus();await p.keyboard.press('Enter');
  const opened=await p.getByRole('menu').innerText(),whileOpen=await trigger.boundingBox();await s.shot('32-keyboard-'+name+'-open-320',p);await p.keyboard.press('Escape');await s.delay(80);
  const returned=await trigger.evaluate(e=>({same:e===document.activeElement,rect:e.getBoundingClientRect().toJSON()}));keyboard.push({name,opened,whileOpen,returned});await s.shot('32-keyboard-'+name+'-returned-320',p);
 }
 await s.record('32-native-escape-replay.json',{keyboard});if(keyboard.some(k=>!k.returned.same||!k.returned.rect.width))throw Error('Native menu Escape did not restore its visible trigger');
 return{build,hits,keyboard,disk:await s.disk()};
}