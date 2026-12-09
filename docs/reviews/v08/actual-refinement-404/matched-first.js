
C.matrix=[];
for(const [name,page] of Object.entries({baseline:C.pages.baseline,candidate:C.pages.main})){
 const origin=name==='baseline'?C.origin.baseline:C.origin.main;
 for(const [route,selector] of [['/','.atlas-today'],['/plans','.plan-library']]){
  await page.goto(origin+'/#'+route,{waitUntil:'networkidle'});
  await page.locator(selector).waitFor();
  await page.evaluate(()=>document.fonts.ready);
  await new Promise(r=>setTimeout(r,250));
  for(const size of [{width:1440,height:900},{width:390,height:844},{width:320,height:568}]){
   await page.setViewportSize(size);
   const label='10-'+name+'-'+(route==='/plans'?'plans':'home')+'-'+size.width;
   const s=await C.capture(label,page);
   C.matrix.push({label,width:s.width,height:s.height,scrollWidth:s.scrollWidth,scrollHeight:s.scrollHeight,text:s.text});
  }
 }
}
C.draftPrograms=C.inputPrograms.filter(program=>program.data.program.weeks.some(week=>week.sessions.some(entry=>C.nativeOriginal.rows[0].value.planDrafts.some(d=>d.value.sourceId===entry.planId))));
C.save('raw/matched-first-matrix.json',C.matrix);
return {matrix:C.matrix.map(({text,...s})=>s),draftPrograms:C.draftPrograms.map(r=>({id:r.id,name:r.data.name})),candidatePlans:await C.pages.main.locator('.plan-library').innerText(),typecheck:fs.readFileSync(path.join(C.evidence,'raw/typecheck.log'),'utf8').slice(-20000)};
