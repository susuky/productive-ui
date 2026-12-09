
const p=R.main.page;
if(await p.getByRole('dialog',{name:'Workout notes',exact:true}).count())await p.getByRole('dialog',{name:'Workout notes',exact:true}).getByRole('button',{name:'Close',exact:true}).click();
await p.setViewportSize({width:1440,height:900});await p.goto(R.afterAnalysisUrl);await p.locator('.chart-canvas').focus();await p.keyboard.press('Home');
const analysis=[];for(const key of ['Home','ArrowRight','End']){await p.keyboard.press(key);analysis.push({key,date:await p.locator('.chart-inspection > time').textContent(),row:await p.locator('.chart-inspection-row').innerText()});}
await p.keyboard.press('Home');const start=R.sizeResults.length;
for(const [w,h]of [[1440,900],[390,844],[320,740]])for(const method of ['root200','body200-fixed-root'])await R.captureSizing('analysis-selected',w,h,method);
await p.setViewportSize({width:1440,height:900});await R.switchLocale(R.main,'ja');
for(const [w,h]of [[1440,900],[390,844],[320,740]])for(const method of ['root200','body200-fixed-root'])await R.captureSizing('health-ja',w,h,method);
await p.setViewportSize({width:1440,height:900});await p.getByRole('button',{name:'握力を記録',exact:true}).click();
for(const [w,h]of [[1440,900],[390,844],[320,740]])for(const method of ['root200','body200-fixed-root'])await R.captureSizing('grip-ja',w,h,method);
await p.getByRole('dialog').getByRole('button',{name:'閉じる',exact:true}).click();
const related=R.sizeResults.slice(start);await R.json('after-related-sizing-summary',related);await R.json('analysis-date-volume-keyboard',{analysis});
const locales=[];
for(const [locale,left,right,method] of [['ja','36.6','38.5','root200'],['zh','36.4','38.3','body200-fixed-root'],['en','36.2','38.1','normal']]){
 await p.evaluate(R.textTools.restoreText);await p.setViewportSize({width:1440,height:900});
 const savedLocale=await R.switchLocale(R.main,locale);
 await R.snap('19-health-'+locale+'-read');
 await p.getByRole('button',{name:/^(Log grip strength|記錄握力|握力を記録)$/}).click();
 const d=p.getByRole('dialog');await d.getByRole('spinbutton',{name:/^(Left|左手) 1$/}).fill(left);await d.getByRole('spinbutton',{name:/^(Right|右手) 1$/}).fill(right);
 await d.locator('.grip-conditions > summary').click();
 await d.getByRole('textbox',{name:/^(Device|器材|測定器)$/}).fill('Gym dynamometer · Cedar December');
 await d.getByRole('textbox',{name:/^(Posture|姿勢)$/}).fill('Seated, elbow at 90 degrees');
 const note='Morning grip check · '+locale+' · same device and seated position; left '+left+' kg, right '+right+' kg.';
 await d.getByRole('textbox',{name:/^(Notes|備註|メモ)$/}).fill(note);
 await p.setViewportSize({width:390,height:844});
 const fonts=method==='normal'?null:await p.evaluate(R.textTools.enlargeText,{factor:2,includeRoot:method==='root200'});
 await R.pause(200);await R.snap('20-health-'+locale+'-grip-filled');
 const form=await d.ariaSnapshot();await d.getByRole('button',{name:/^(Save|儲存|保存)$/}).focus();await p.keyboard.press('Enter');await d.waitFor({state:'hidden'});
 const message=await p.getByText(/^(Grip saved|握力已儲存|握力を保存しました)$/).textContent();
 await p.evaluate(R.textTools.restoreText);await p.reload();await p.locator('.wellness-dashboard').waitFor();await R.pause(300);
 const readback=await p.locator('body').ariaSnapshot();await R.snap('21-health-'+locale+'-saved-reloaded');
 locales.push({locale,savedLocale,left,right,note,method,fonts,form,message,readback,containsLeft:readback.includes(left),containsRight:readback.includes(right)});
}
await R.json('health-three-locales-save-reload',locales);
await p.setViewportSize({width:1440,height:900});await p.goto(new URL(R.afterBenchmarkUrl).origin+'/#/train?view=history');await p.getByRole('button',{name:'Add workout log',exact:true}).click();
return {analysis,related,locales:locales.map(({locale,savedLocale,left,right,message,containsLeft,containsRight})=>({locale,savedLocale,left,right,message,containsLeft,containsRight})),newWorkoutDialog:await p.getByRole('dialog').ariaSnapshot()};
