require('./support.cjs')(async ({visit,download,home,assert,fs})=>{
 for (const [w,h] of [[390,640],[320,480]]) {
  const p=await visit(w,h);
  const tap=id=>p.tap('#'+id);
  const text=id=>p.locator('#'+id).textContent();
  const value=()=>p.locator('#target').inputValue();
  const fill=async s=>{await tap('target');await p.fill('#target',s)};
  const check=async key=>{
   assert.equal(await text('key'),key);
   const hit=await p.evaluate(()=>['skip','draft','approve','back','more','prev','next'].every(id=>{
     const b=document.getElementById(id),r=b.getBoundingClientRect();
     return r.width>=43.99&&r.height>=43.99&&r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
   })&&innerWidth===document.documentElement.scrollWidth);
   if(!hit) console.log(await p.evaluate(()=>['skip','draft','approve','back','more','prev','next'].map(id=>{const r=document.getElementById(id).getBoundingClientRect();return [id,r.width,r.height,r.left,r.top]})));
   assert(hit,'Touch controls within viewport, hit-test and size >=44px');
  };
  await tap('review');await check('guide.hello');await fill('早安');await tap('approve');
  assert.match(await text('problem'),/guest/);await check('guide.hello');await p.tap('#slots button');
  assert.equal(await value(),'早安{guest}');await tap('approve');await check('guide.intro');
  await tap('undo');await check('guide.hello');await tap('redo');await check('guide.intro');
  await fill('港灣三寶');await tap('skip');await check('tour.progress');await tap('prev');assert.equal(await value(),'港灣三寶');
  await tap('draft');await check('tour.progress');await fill('第{total}');await tap('approve');assert.match(await text('problem'),/index/);
  await p.tap('#slots button');await tap('approve');await check('tour.done');
  await tap('back');assert.equal(await text('count'),'14 of 20 approved');await p.tap('#rows button');
  await check('guide.intro');await tap('clear');assert.equal(await value(),'');await tap('undo');assert.equal(await value(),'港灣三寶');
  await tap('back');await tap('more');const copy=await download(p,'#copy','tap');
  assert.equal(copy.data.entries[2].status,'draft');
  await tap('more');const pack=await download(p,'#publish','tap');assert.equal(pack.data.strings['guide.intro'],copy.data.entries[2].source);
  await p.reload();await p.waitForSelector('#rows li');assert.equal(await text('count'),'14 of 20 approved');
  await tap('more');const [fc]=await Promise.all([p.waitForEvent('filechooser'),tap('open')]);await fc.setFiles('site/catalogs/fr.json');
  await p.waitForFunction(()=>document.querySelector('#locale').textContent==='fr');
  await tap('review');await check('tour.progress');await tap('approve');await check('tour.next');
  await fill('Suite');await tap('approve');await check('object.less');
  await p.goto(home+'guide/');await p.getByText('Welcome, Ari!').waitFor();await p.setInputFiles('#file',pack.file);
  await p.getByText('早安Ari').waitFor();await tap('next');await tap('more');assert(await p.isVisible('#story'));
  console.log('Passed',w,h,'touch entry and list, placeholder correction, approval, draft, skip/prev, undo/redo, clear, tap targets, downloads, reload, fr import and advance, guide story');
  await p.context().close();
 }
});
