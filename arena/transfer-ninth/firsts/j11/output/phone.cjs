require('./check.cjs')(async ({open,assert,read})=>{
 for(const [width,height] of [[320,480],[390,640]]){
  const p=await open(width,height);
  const $=id=>p.locator('#'+id);
  const tap=id=>$(id).tap();
  const get=id=>$(id).textContent();
  const current=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('gallery-desk/current-v1')));
  const bounds=async(...ids)=>{
    for (const id of ids) {
      const b=await $(id).boundingBox();
      assert.ok(b && b.x>=0 && b.x+b.width<=width+0.5 && b.y>=0 && b.y+b.height<=height+0.5,id+': '+JSON.stringify(b));
    }
    const dims=await p.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth]);
    assert.deepEqual(dims,[width,height,width]);
  }
  await p.waitForSelector('#target');
  await bounds('browse','menu','previous','next','target','tokens','approve','draft');
  await tap('approve'); assert.equal(await get('key'),'guide.intro');
  await tap('undo'); assert.equal(await get('key'),'guide.hello');
  await tap('redo'); assert.equal(await get('key'),'guide.intro');
  await tap('target');await p.keyboard.insertText('港口的三件展品。');
  await tap('next');assert.equal(await get('key'),'tour.progress');
  await tap('previous');assert.equal(await $('target').inputValue(),'港口的三件展品。');
  await tap('draft');
  assert.equal((await current()).entries[2].status,'draft');
  assert.equal(await get('key'),'tour.progress');
  await $('target').fill('第');await tap('approve');
  assert.match(await get('problem'),/index.*total/);
  await bounds('problem','inserts','draft','approve','cancel');
  await $('inserts').locator('button').nth(1).tap();
  await $('inserts').locator('button').first().tap();
  assert.equal(await $('target').inputValue(),'第{total}{index}');
  await tap('approve');assert.equal(await get('key'),'tour.done');
  await tap('browse');
  await bounds('menu','return','filter','search','count');
  await $('filter').selectOption('approved');
  await $('search').fill('guide.hello');
  await $('rows').locator('button').first().tap();
  assert.equal(await get('key'),'guide.hello');
  await tap('clear');
  assert.equal((await current()).entries[1].status,'empty');
  assert.ok(await $('rest').isVisible());
  await tap('undo');assert.equal((await current()).entries[1].status,'approved');
  await tap('browse');await $('search').fill('');await $('filter').selectOption('unfinished');
  await $('rows').locator('button').first().tap();
  console.log(width,'PASS touch approve, undo, redo, next/previous held edit, draft advance, missing and token inserts, list bounds, approved search, clear and undo');
  await tap('menu');
  await bounds('open','copy','publish','shortcuts');
  await tap('shortcuts');assert.ok(await $('help').isVisible());await tap('closeHelp');
  await tap('menu');
  const [choose]=await Promise.all([p.waitForEvent('filechooser'),tap('open')]);await choose.setFiles('site/catalogs/fr.json');
  await p.waitForFunction(()=>document.querySelector('#locale').textContent==='fr');
  assert.deepEqual(await current(),read('site/catalogs/fr.json'));
  for(const s of ['tour.progress','tour.next','object.less','lantern.title','card.caption']){
    assert.equal(await get('key'),s);
    await bounds('key','target','draft','approve');
    if(s==='tour.next')await $('target').fill('Suivant');
    if(s==='lantern.title')await $('target').fill('La lanterne rouge');
    await tap('approve');
  }
  assert.match(await get('restTitle'),/All translations approved/);
  await tap('undo');assert.equal(await get('key'),'card.caption');await tap('redo');
  assert.ok(await $('rest').isVisible());
  await p.reload();await p.waitForSelector('#restAction');
  const [d]=await Promise.all([p.waitForEvent('download'),tap('restAction')]);
  assert.equal(d.suggestedFilename(),'fr-visitor.json');
  await d.saveAs('output/fr-'+width+'.json');
  const pack=read('output/fr-'+width+'.json');
  assert.equal(pack.strings['tour.next'],'Suivant');
  assert.equal(pack.strings['lantern.title'],'La lanterne rouge');
  await tap('browse');await tap('reset');assert.equal(await $('rows').locator('button').count(),20);
  await p.close();console.log(width,'PASS file menu, help, French import, five approvals including two empty, completion, undo/redo, reload, download and return to all');
 }
});
