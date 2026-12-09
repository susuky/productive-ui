
const p=R.main.page;if(await p.getByRole('dialog',{name:'Workout notes',exact:true}).count())await p.getByRole('dialog',{name:'Workout notes',exact:true}).getByRole('button',{name:'Close',exact:true}).click();
R.menuResults=[];
for(const [w,h] of [[1440,900],[390,844],[320,740]]) for(const method of ['normal','root200','body200-fixed-root']){
 await p.evaluate(R.textTools.restoreText);await p.setViewportSize({width:w,height:h});
 const trigger=p.locator('summary[aria-label="More actions for Barbell Squat"]');
 await trigger.focus();await p.keyboard.press('Enter');
 const fonts=method==='normal'?null:await p.evaluate(R.textTools.enlargeText,{factor:2,includeRoot:method==='root200'});
 await R.pause(300);
 const observed=await p.locator('.workout-exercise-actions[open]').evaluate(menu=>{
  const panel=menu.querySelector('.workout-exercise-menu'),bounds=panel.getBoundingClientRect(),s=getComputedStyle(panel);
  return {open:menu.open,viewport:{width:innerWidth,height:innerHeight},panel:{x:bounds.x,y:bounds.y,width:bounds.width,height:bounds.height,right:bounds.right,bottom:bounds.bottom,overflow:s.overflowY},buttons:[...panel.querySelectorAll('button')].map(el=>{const r=el.getBoundingClientRect(),style=getComputedStyle(el);return {label:el.textContent.trim(),x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom,fontSize:style.fontSize,lineHeight:style.lineHeight,hit:el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)),disabled:el.disabled,insideViewport:r.x>=0&&r.right<=innerWidth&&r.y>=0&&r.bottom<=innerHeight}}),cssZoom:{root:getComputedStyle(document.documentElement).zoom,body:getComputedStyle(document.body).zoom}};
 });
 const name='15-after-v2-exercise-menu-'+w+'-'+method;
 await R.json(name,{fonts,observed});
 await p.screenshot({path:R.path.join(R.ev,'screens',name+'.png')});
 await R.fs.writeFile(R.path.join(R.ev,'screens',name+'.aria.txt'),await p.locator('body').ariaSnapshot());
 R.menuResults.push({width:w,method,open:observed.open,panel:observed.panel,allButtonsHit:observed.buttons.every(x=>x.hit),allButtonsInside:observed.buttons.every(x=>x.insideViewport),fontSizes:observed.buttons.map(x=>x.fontSize)});
 await p.keyboard.press('Escape');
}
await p.evaluate(R.textTools.restoreText);await p.setViewportSize({width:320,height:740});
await p.getByRole('button',{name:'Analyze Barbell Squat',exact:true}).click();
await p.getByRole('combobox',{name:'Analysis metric',exact:true}).focus();await p.keyboard.press('End');await p.keyboard.press('Enter');
await p.getByRole('combobox',{name:'Period',exact:true}).focus();await p.keyboard.press('Home');await p.keyboard.press('ArrowDown');await p.keyboard.press('ArrowDown');await p.keyboard.press('Enter');
await p.locator('.chart-canvas').focus();await p.keyboard.press('Home');await p.locator('.chart-inspection-name').waitFor();
R.afterAnalysisUrl=p.url();
const name=await p.locator('.chart-inspection-name').evaluate(el=>{const r=el.getBoundingClientRect(),s=getComputedStyle(el),range=document.createRange();range.selectNodeContents(el);return {text:el.textContent,font:s.fontSize,rect:{x:r.x,y:r.y,width:r.width,height:r.height},lineRects:[...range.getClientRects()].map(r=>({x:r.x,y:r.y,width:r.width,height:r.height}))}});
await R.snap('16-after-v2-analysis-320');await R.json('after-v2-analysis-320',{name,layout:await R.measureLayout(p),aria:await p.locator('body').ariaSnapshot()});
return {menu:R.menuResults,analysis:name};
