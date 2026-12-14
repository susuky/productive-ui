const {run}=require('./desk.cjs');
run(async({p,tap,shot,touch,width})=>{
 const state=()=>p.evaluate(()=>[document.querySelector('.current').innerText, ...['#go','.preview','.preview + .preview'].map(s=>{let r=document.querySelector(s).getBoundingClientRect();return [s,r.top,r.bottom]})]);
 await shot('pass1-initial');console.log(await state());
 touch?await tap('#go'):await p.keyboard.press('g');
 await tap('#undo');
 if(touch)await tap('#switch');else await p.keyboard.press('/');
 await p.fill('#query','3.5');await shot('pass1-compare');
 await tap('[data-choose="C-008"]');console.log(await state());await shot('pass1-standby');
 await tap('#liveCue .edit');await p.fill('#note','Watch the window in the top corner.\nStand by for the second movement. Keep the light until stage right is clear.');await tap('.primary');
 await shot('pass1-extended');console.log(await state());
 await tap('#go');await tap('#undo');await p.reload();await p.locator('.current').waitFor();console.log('after undo + reload',await state());
},'site');
