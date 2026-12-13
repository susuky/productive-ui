const {run}=require('./chrome-observe.cjs')
const {btn,assert,edit,jot,xS,xN,note,field,dlg,download,log,hold,temp,expected,shared,discard,saveS,saveN,undo}=require('./helpers.cjs')
const file='**/assets/app.js*'
run(async via=>{
 const c=await via.context()
 try{
  await c.route(file,route=>route.fulfill({path:'legacy-app.js',contentType:'text/javascript'}))
  const p=await via.page(c),original=await download(p,'original')
  const old='  Saved on v1 / 舊版正式便箋\n  café  '
  await jot(p,old);await saveN(p);await dlg(p).waitFor({state:'hidden'})
  const base=await download(p,'committed')
  assert.deepEqual(shared(base),expected(original,[{notes:old}]))
  await edit(p,'12:38',temp);await xS(p);await dlg(p).waitFor({state:'hidden'})
  await jot(p,hold);await xN(p);await dlg(p).waitFor({state:'hidden'})
  const before=await download(p,'legacy')
  assert.deepEqual(shared(before),expected(base,[],{start:'12:38',notes:temp},hold))
  const keys=p=>p.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('mend-')).sort())
  log('legacy',{keys:await keys(p)})
  await p.close();await c.unroute(file)
  const q=await via.page(c)
  assert.deepEqual(await download(q,'migrated'),before);log('migrated',{keys:await keys(q)})
  await q.reload();assert.deepEqual(await download(q,'reopened'),before)
  await edit(q);assert.equal(await field(q).inputValue(),temp);await discard(q);await dlg(q).waitFor({state:'hidden'})
  await jot(q);assert.equal(await note(q).inputValue(),hold);await saveN(q);await dlg(q).waitFor({state:'hidden'})
  assert.deepEqual(shared(await download(q,'saved')),expected(base,[{notes:hold}]))
  await undo(q);assert.deepEqual(await download(q,'restored'),base)
  await undo(q);assert.deepEqual(await download(q,'full-undo'),original);assert.deepEqual(await keys(q),[]);log('pass',{id:'upgrade'})
 }finally{await c.close()}
})
