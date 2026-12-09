const h=state.test,results=[];
for(const kind of ['cue','shoe'])await stopChrome(kind);
for(const kind of ['cue','shoe']){
 const p=await startChrome(kind,'final-compositions',false),origin='http://127.0.0.1:'+(kind==='cue'?26780:26781)+'/',routes={A:'',B:kind==='cue'?'?layout=board':'?layout=receipt'};
 for(const [route,suffix] of Object.entries(routes)){
  await p.goto(origin+suffix,{waitUntil:'networkidle'});
  for(const width of [1440,390,320]){await p.setViewportSize({width,height:width===1440?1000:width===390?844:568});await p.evaluate(()=>scrollTo(0,0));await capture(kind,'final-'+kind+'-'+route+'-empty-'+width);}
  await h.native(kind,'final-'+kind+'-'+route+'-empty-content');
 }
 h.assert.ok(fs.readFileSync(path.join(ev,'final-'+kind+'-A-empty-content.json')).equals(fs.readFileSync(path.join(ev,'final-'+kind+'-B-empty-content.json'))));
 const seed=JSON.parse(fs.readFileSync(path.join(doc,kind,'inputs/native-work.json'),'utf8'));await h.importNative(kind,path.join(doc,kind,'inputs/native-work.json'));
 for(const [route,suffix] of Object.entries(routes)){
  await p.goto(origin+suffix,{waitUntil:'networkidle'});await p.setViewportSize({width:1440,height:1000});
  if(kind==='cue'){await p.locator('[data-show=show-1]').click();await p.locator('#task-filter').selectOption('all');}else{await p.locator('[data-filter=all]').click();await p.locator('[data-record=job-2]').click();}
  for(const width of [1440,390,320]){
   await p.setViewportSize({width,height:width===1440?1000:width===390?844:568});await p.evaluate(()=>scrollTo(0,0));await capture(kind,'final-'+kind+'-'+route+'-populated-'+width);h.write('final-'+kind+'-'+route+'-layout-'+width,await p.evaluate(()=>{const rect=el=>{if(!el)return null;const r=el.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,font:getComputedStyle(el).fontSize,lineHeight:getComputedStyle(el).lineHeight}};return {viewport:{width:innerWidth,height:innerHeight},bodyFont:getComputedStyle(document.body).fontSize,repair:[...document.querySelectorAll('.working-copy .longtext')].map(rect),cueRows:[...document.querySelectorAll('.cue')].map(rect),firstHeading:rect(document.querySelector('h2')),editor:rect(document.querySelector('#editor'))}}));
   if(kind==='cue')await p.locator('[data-edit-task=t5]').click();else await p.locator('[data-action=resume]').click();
   const expected=seed.drafts[kind==='cue'?'show-1:t5':'job-2'].data,actual=await h.readEditor(kind);
   if(kind==='cue')h.assert.deepEqual(actual,expected);else for(const[k,v]of Object.entries(expected)){if(k==='photos')continue;if(k==='pickup')h.assert.equal(actual.pickupDate+'T'+actual.pickupTime,v);else h.assert.equal(actual[k],v);}
   await capture(kind,'final-'+kind+'-'+route+'-active-'+width);
   if(width===320){await p.locator('[name=notes]').click();await p.locator('[name=notes]').press('Control+End');await capture(kind,'final-'+kind+'-'+route+'-active-end-'+width);}
   await p.locator(kind==='cue'?'#close':'#editor-close').click();
  }
  const data=await h.native(kind,'final-'+kind+'-'+route+'-populated-content');h.assert.deepEqual(kind==='cue'?data.shows:data.records,kind==='cue'?seed.shows:seed.records);h.assert.deepEqual(data.drafts,seed.drafts);
  results.push({kind,route,widths:[1440,390,320],states:['empty','populated','active original unfinished draft'],completeOriginalRecordsEqual:true,completeOriginalDraftsEqual:true});
 }
 h.assert.ok(fs.readFileSync(path.join(ev,'final-'+kind+'-A-populated-content.json')).equals(fs.readFileSync(path.join(ev,'final-'+kind+'-B-populated-content.json'))));
 await p.goto(origin,{waitUntil:'networkidle'});await p.setViewportSize({width:390,height:844});
}
h.write('final-compositions-complete-content-comparison',results);return results;
