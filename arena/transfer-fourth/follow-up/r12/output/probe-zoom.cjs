const fs=require('fs'),assert=require('node:assert/strict');
const original=JSON.parse(fs.readFileSync('input/samples/round.json','utf8')),results=[];
require('./browser.cjs')(async page=>{
 for(const disableDoubleZoom of [false,true,false,true]){
  const p=await page(320,480,'site/',true);
  await p.locator('#file').setInputFiles('input/samples/round.json');await p.locator('#home').tap();
  await p.evaluate(disable=>{if(disable)venueMap.doubleClickZoom.disable();window.zoomTrace=[];venueMap.on('zoomstart zoomend movestart moveend',e=>window.zoomTrace.push({type:e.type,time:performance.now(),zoom:venueMap.getZoom(),center:venueMap.getCenter()}));},disableDoubleZoom);
  const steps=[];
  for(const idx of [5,2,3,1,0,4]){
   const rect=await p.locator('.point-pin').nth(idx).boundingBox(),x=rect.x+22,y=rect.y+22;
   const before=await p.evaluate(({x,y})=>({time:performance.now(),zoom:venueMap.getZoom(),size:venueMap.getSize(),center:venueMap.getCenter(),hit:document.elementFromPoint(x,y)?.closest('.point-pin')?.getAttribute('aria-label')??null}),{x,y});
   await p.touchscreen.tap(x,y);
   const after=await p.evaluate(()=>{const key=Object.keys(localStorage).find(k=>k.startsWith('map-rounds/'));return {time:performance.now(),zoom:venueMap.getZoom(),work:JSON.parse(localStorage.getItem(key)).round};});
   assert.deepEqual(after.work.points,original.points);
   steps.push({idx,expected:original.points[idx].id,x,y,before,selected:after.work.selectedId,afterZoom:after.zoom,matches:after.work.selectedId===original.points[idx].id});
  }
  await p.waitForTimeout(500);
  const end=await p.evaluate(()=>{const key=Object.keys(localStorage).find(k=>k.startsWith('map-rounds/'));return {zoom:venueMap.getZoom(),work:JSON.parse(localStorage.getItem(key)).round,zoomTrace:window.zoomTrace};});
  assert.deepEqual(end.work.points,original.points);
  const trial=results.length+1;await p.screenshot({path:'output/zoom-'+trial+'.png'});
  results.push({trial,disableDoubleZoom,steps,end});await p.context().close();
 }
 fs.writeFileSync('output/zoom-results.json',JSON.stringify({observedAt:new Date().toISOString(),intervention:'For true cases only, venueMap.doubleClickZoom.disable() in browser memory. Copied product files untouched.',results},null,2));
 console.log(JSON.stringify(results.map(r=>({trial:r.trial,disableDoubleZoom:r.disableDoubleZoom,missed:r.steps.filter(s=>!s.matches).map(s=>({expected:s.expected,x:s.x,y:s.y,hit:s.before.hit,selected:s.selected,zoom:s.before.zoom})),firstZoom:r.steps[0].before.zoom,finalZoom:r.end.zoom,finalSelection:r.end.work.selectedId,zoomTrace:r.end.zoomTrace,rawPointRecordsUnchanged:true})),null,2));
});