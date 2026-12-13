const fs=require('fs');
const results=[];
require('./browser.cjs')(async page=>{
 for(const delay of [0,0,0,0,0,50,120,200,320,320]){
  const trial=results.length+1,p=await page(320,480,'site/',true);
  await p.locator('#file').setInputFiles('input/samples/round.json');
  await p.locator('#home').tap();
  await p.evaluate(()=>{window.eventTrace=[];for(const type of ['pointerdown','pointerup','pointercancel','touchstart','touchend','click','dblclick'])document.addEventListener(type,e=>{const target=e.target.closest?.('.point-pin');window.eventTrace.push({type,time:performance.now(),detail:e.detail??null,label:target?.getAttribute('aria-label')??null,target:e.target.tagName,x:e.clientX??e.touches?.[0]?.clientX??null,y:e.clientY??e.touches?.[0]?.clientY??null});},{capture:true,passive:true});});
  const state=()=>p.evaluate(()=>{const key=Object.keys(localStorage).find(k=>k.startsWith('map-rounds/'));const r=JSON.parse(localStorage.getItem(key)).round;return{time:performance.now(),selectedId:r.selectedId,domSelected:Array.from(document.querySelectorAll('.point-pin[aria-pressed=true]')).map(x=>x.getAttribute('aria-label')),points:r.points,view:r.view};});
  const steps=[];
  for(const idx of [5,2,3,1,0,4]){
   const pins=p.locator('.point-pin'),rect=await pins.nth(idx).boundingBox(),expected=(await state()).points[idx].id;
   const hit=await p.evaluate(({x,y})=>{let e=document.elementFromPoint(x,y);return {tag:e?.tagName,label:e?.closest('.point-pin')?.getAttribute('aria-label')??null}}, {x:rect.x+22,y:rect.y+22});
   await p.touchscreen.tap(rect.x+22,rect.y+22);
   const immediate=await state();
   if(delay)await p.waitForTimeout(delay);
   const settled=await state();
   steps.push({idx,expected,rect,hit,immediate,settled,immediateMatches:immediate.selectedId===expected,afterDelayMatches:settled.selectedId===expected});
  }
  await p.waitForTimeout(500);
  const final=await state(),events=await p.evaluate(()=>window.eventTrace);
  if(steps.some(s=>!s.immediateMatches)||final.selectedId!=='water')await p.screenshot({path:'output/probe-'+trial+'-final.png'});
  results.push({trial,delay,steps,final,events});
  await p.context().close();
 }
 fs.writeFileSync('output/probe-results.json',JSON.stringify({observedAt:new Date().toISOString(),productFilesChanged:false,results},null,2));
 console.log(JSON.stringify(results.map(r=>({trial:r.trial,delay:r.delay,immediateMiss:r.steps.filter(s=>!s.immediateMatches).map(s=>({expected:s.expected,actual:s.immediate.selectedId})),delayedMiss:r.steps.filter(s=>!s.afterDelayMatches).map(s=>s.expected),final:r.final.selectedId,clicks:r.events.filter(e=>e.type==='click'||e.type==='dblclick').map(e=>({type:e.type,label:e.label,detail:e.detail,time:e.time}))})),null,2));
});