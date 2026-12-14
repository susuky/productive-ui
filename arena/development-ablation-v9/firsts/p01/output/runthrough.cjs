const {run}=require('./desk.cjs'),assert=require('assert/strict'),seed=require('../input/product/show.json');
const dest=process.argv[2]||'run';
run(async({p,tap,shot,width,touch})=>{
 const rect=async()=>p.locator('#go').boundingBox(),initial=await rect();
 const data=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('cue-desk:'+location.pathname)));
 const visible=()=>p.evaluate(()=>{
  const scroller=document.getElementById('callContent'),end=scroller.getBoundingClientRect().bottom;
  return {overflow:scroller.scrollHeight-scroller.clientHeight, horizontal:scroller.scrollWidth-scroller.clientWidth,
   next:document.querySelector('.current .cueName').textContent,
   head:Math.round(end-document.querySelector('.details').getBoundingClientRect().bottom),
   previews:[...document.querySelectorAll('.preview')].map(e=>Math.round(end-e.getBoundingClientRect().bottom))};
 });
 const tapGo=async()=>touch?p.touchscreen.tap(initial.x+4,initial.y+initial.height/2):p.keyboard.press('g');
 await shot(dest+'-start');
 for(let i=0;i<seed.cues.length;i++){
  const cue=seed.cues[i];
  const state=await data();
  assert.equal(state.nextCueId,cue.id);
  assert.deepEqual(state.calledCueIds,seed.cues.slice(0,i).map(c=>c.id));
  const view=await visible(),now=await rect();
  if(touch){
   console.log(cue.id,...Object.values(view),now.y);
   assert.equal(view.horizontal,0);assert(view.head>=0);assert(view.previews[0]>=0||!view.previews.length);
   assert.deepEqual(now,initial);assert.equal(await p.locator('#goCue').textContent(),view.next);
  }
  if([1,2,4,6,7,8,15,16,17,18,19,23].includes(i))await shot(dest+'-'+cue.id);
  if(i===8){await tap('#undo');assert.equal((await data()).nextCueId,'C-008');await tapGo()}
  await tapGo()
 }
 assert.equal((await data()).nextCueId,null);assert(await p.locator('#go').isDisabled());
 await shot(dest+'-end');await tap('#undo');assert.equal((await data()).nextCueId,'C-024');
 await p.reload();await p.locator('#go:enabled').waitFor();assert.equal((await data()).nextCueId,'C-024');
 await tapGo();await tap('.end button');await p.fill('#query','C-001');await tap('[data-choose="C-001"]');
 await shot(dest+'-recall');await tapGo();assert.equal((await data()).calledCueIds.length,24);await tap('#undo');assert.equal((await data()).calledCueIds.length,24);
 await tap('#undo');assert.equal((await data()).nextCueId,null);
 console.log('pass',width,initial)
});
