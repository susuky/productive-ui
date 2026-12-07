globalThis.viewports=[{width:1440,height:960},{width:390,height:844},{width:320,height:568},{width:390,height:480}];
globalThis.rects=async selector=>page.locator(selector).evaluateAll(es=>es.filter(e=>e.getClientRects().length).map(e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return{text:e.innerText,aria:e.getAttribute('aria-label'),tag:e.tagName,id:e.id,rect:r.toJSON(),font:s.fontSize,line:s.lineHeight,scrollWidth:e.scrollWidth,clientWidth:e.clientWidth}}));
globalThis.bookGeometry=async()=>page.evaluate(()=>{
 const glyph=e=>{const r=document.createRange();r.selectNodeContents(e);return{text:e.textContent,box:e.getBoundingClientRect().toJSON(),rects:[...r.getClientRects()].map(r=>r.toJSON())}};
 const rows=[...document.querySelectorAll('[data-reservation]')].map(r=>{const date=glyph(r.querySelector('.pickup-day')),name=glyph(r.querySelector('.customer-button'));const intersections=date.rects.flatMap(a=>name.rects.filter(b=>a.left<b.right&&b.left<a.right&&a.top<b.bottom&&b.top<a.bottom).map(b=>({date:a,name:b,overlapX:Math.min(a.right,b.right)-Math.max(a.left,b.left)})));return{id:r.dataset.reservation,date,name,intersections,gap:name.box.x-date.box.right};});
 return {viewport:{width:innerWidth,height:innerHeight},rootWidth:document.documentElement.scrollWidth,rows};
});
globalThis.selectConversation=async id=>{
 if(await page.locator('[data-ticket="'+id+'"]').isVisible())await page.locator('[data-ticket="'+id+'"]').click();
 else if(await page.locator('#back-inbox').isVisible()){await page.locator('#back-inbox').click();await page.locator('[data-ticket="'+id+'"]').click();}
 await page.locator('.thread-top').waitFor({state:'visible'});
};
globalThis.measureStillwork=async()=>{
 const results=[];
 for(const v of viewports)for(const factor of [1,2]){
  await clearScale();await page.setViewportSize(v);await selectConversation(2);
  const name='stillwork-B-'+v.width+'x'+v.height+'-'+factor+'x',fonts=await scale(v,factor,name);
  const controls=await rects('.thread-top>button,.thread-top>details>summary');
  const row={viewport:v,factor,fonts,controls,root:await page.evaluate(()=>({width:innerWidth,scrollWidth:document.documentElement.scrollWidth})),directOpen:await page.locator('.thread-top>[data-open-linked-note]').count()};
  save(name+'-metrics.json',row);results.push(row);
  if(v.width===320&&factor===2)await shot(name);
 }
 save('stillwork-responsive-matrix.json',results);
 return results.map(r=>({viewport:r.viewport,factor:r.factor,mismatches:r.fonts?.mismatches||0,directOpen:r.directOpen,root:r.root}));
};
globalThis.measureBookshop=async variant=>{
 const results=[];const vs=variant==='B'?viewports:[{width:1440,height:960},{width:320,height:568},{width:390,height:480}];
 for(const v of vs)for(const factor of (variant==='B'?[1,2]:v.width===1440?[1]:[2])){
  const name='bookshop-'+variant+'-final-matrix-'+v.width+'x'+v.height+'-'+factor+'x',fonts=await scale(v,factor,name);
  await page.locator('.pickup-day').first().evaluate(e=>e.scrollIntoView({block:'start',behavior:'instant'}));await settle();
  const metrics=await bookGeometry();const row={viewport:v,factor,fonts,...metrics,nav:await rects('.header-inner button')};save(name+'-metrics.json',row);results.push(row);
  if(factor===2&&(v.width===320||v.height===480))await shot(name+'-paired');
 }
 save('bookshop-'+variant+'-final-responsive-matrix.json',results);
 return results.map(r=>({viewport:r.viewport,factor:r.factor,fontMismatches:r.fonts?.mismatches||0,width:r.rootWidth,rows:r.rows.map(x=>({id:x.id,gap:x.gap,intersections:x.intersections.length}))}));
};
globalThis.measurePhotography=async()=>{
 const results=[];
 for(const v of viewports)for(const factor of [1,2]){
  const name='photography-B-'+v.width+'x'+v.height+'-'+factor+'x',fonts=await scale(v,factor,name);
  await page.locator('#work').evaluate(e=>e.scrollIntoView({block:'start',behavior:'instant'}));await settle();
  const row={viewport:v,factor,fonts,gallery:await page.locator('#gallery [data-photo]').evaluateAll(es=>es.map(e=>({id:e.dataset.photo,title:e.querySelector('h3').textContent,image:e.querySelector('img').getAttribute('src'),complete:e.querySelector('img').complete,naturalWidth:e.querySelector('img').naturalWidth}))),root:await page.evaluate(()=>({width:innerWidth,scrollWidth:document.documentElement.scrollWidth})),controls:await rects('.work-filters button,#gallery button')};save(name+'-metrics.json',row);results.push(row);
  if(v.width===390&&v.height===844&&factor===1)await shot(name+'-favorites');
 }
 save('photography-responsive-matrix.json',results);
 return results.map(r=>({viewport:r.viewport,factor:r.factor,mismatches:r.fonts?.mismatches||0,order:r.gallery.map(x=>x.id),images:r.gallery.every(x=>x.complete&&x.naturalWidth>0),root:r.root}));
};
return {measurementsReady:true};
