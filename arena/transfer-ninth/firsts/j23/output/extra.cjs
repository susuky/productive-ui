require('./try.cjs')(async({start,assert,fs})=>{
 const p=await start();
 const cat=JSON.parse(fs.readFileSync('site/catalogs/zh-Hant.json'));
 const key=()=>p.innerText('#key');
 const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('gallery-desk/current-v1')));
 await p.fill('#search','嗨');
 assert.equal(await p.locator('#rows li').count(),1);
 await p.click('#review');
 assert.equal(await key(),'guide.hello');
 for(const opts of [{isComposing:true},{repeat:true}]) {
   await p.dispatchEvent('#target','keydown',{key:'Enter',ctrlKey:true,...opts});
   assert.equal(await p.isVisible('#entry'),true);
   assert.deepEqual(await saved(),cat);
 }
 await p.fill('#target','訪客');
 await p.keyboard.press('Control+s');
 assert.equal((await saved()).entries[1].status,'draft');
 assert.equal((await saved()).entries[1].target,'訪客');
 assert.equal(await p.isVisible('#finish'),true);
 await p.keyboard.press('Escape');
 assert.equal(await p.locator('#rows li').count(),0);
 await p.keyboard.press('Control+z');
 assert.deepEqual(await saved(),cat);
 await p.fill('#search','');
 await p.selectOption('#filter','empty');
 await p.click('#review');
 for(const [id,value] of [['guide.intro','介紹'],['tour.done','結束'],['card.title','冬日']]){
  assert.equal(await key(),id);
  await p.fill('#target',value);
  await p.keyboard.press('Control+Enter');
 }
 assert.equal(await p.isVisible('#finish'),true);
 assert.equal(await p.locator('#rows li').count(),0);
 assert.equal((await saved()).entries.filter(e=>e.status==='approved').length,15);
 await p.keyboard.press('Escape');
 await p.selectOption('#filter','draft');
 assert.equal(await p.locator('#rows li').count(),5);
 await p.click('#review');
 for(const id of ['guide.hello','tour.progress','visit.hint','lantern.story','bell.caption']) {
  assert.equal(await key(),id);await p.keyboard.press('Control+Enter');
 }
 assert.equal(await p.innerText('#result'),'All entries approved');
 const [dl]=await Promise.all([p.waitForEvent('download'),p.click('#export')]);
 const pack=JSON.parse(fs.readFileSync(await dl.path()));
 assert.deepEqual(pack.strings,Object.fromEntries((await saved()).entries.map(e=>[e.key,e.target])));
 await p.click('#return');
 await p.selectOption('#filter','approved');
 assert.equal(await p.locator('#rows li').count(),20);
 assert.equal(await p.isDisabled('#review'),true);
 await p.click('#edit-19');
 assert.equal(await key(),'bell.story');
 await p.fill('#target','待修改');
 await p.click('#draft');
 await p.keyboard.press('Control+z');
 assert.equal(await p.locator('#rows li').count(),20);
 console.log('Composition/repeat guards, target search, draft without complete slots, empty-only and draft-only passes, completion download and approved single edit undo passed.');
});
