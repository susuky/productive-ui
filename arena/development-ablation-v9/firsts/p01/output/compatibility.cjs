const {run}=require('./desk.cjs'),assert=require('node:assert/strict'),fs=require('node:fs');
run(async({p,tap,shot,touch,width,url})=>{
 const current=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('cue-desk:'+new URL('.',location.href).pathname)));
 await tap('#go');
 if(touch)await tap('#switch');else await p.keyboard.press('/');
 await p.fill('#query','12.5');await tap('[data-choose="C-018"]');
 await tap('#liveCue .edit');await p.fill('#note','Hold 8 seconds.\nKeep the window lit.');await tap('.primary');
 const old=await current();assert.equal(old.history.length,3);
 await shot('prior-'+width);
 await p.route('**/*',route=>{
  const u=new URL(route.request().url()),file=u.pathname.split('/').pop()||'index.html';
  if(u.origin!==new URL(url).origin||!['index.html','desk.css','desk.js','show.json'].includes(file))return route.abort();
  return route.fulfill({path:'site/'+file})
 });
 await p.reload();await p.locator('#goCue').waitFor({state:'attached'});await p.locator('.current').waitFor();
 assert.deepEqual(old,await current());await shot('migrated-'+width);
 await tap('#undo');assert.deepEqual((await current()).cues,require('../input/product/show.json').cues);
 if(touch)await tap('#go');else await p.keyboard.press('g');
 assert.equal((await current()).nextCueId,'C-019');
 await tap('#undo');await tap('#undo');await tap('#undo');
 assert.deepEqual(await current(),require('../input/product/show.json'));
 console.log('preserved original localStorage across deployment and reversed edits, call, jump',width)
},'input/product');
