const run=require('./run.cjs');
run(async({create,sizes})=>{
 for(const size of sizes){
  const p=await create(size);const method=size[0]<500?'tap':'click';
  const shot=name=>p.screenshot({path:'output/first-'+size[0]+'-'+name+'.png'});
  await shot('initial');
  await p.getByRole('button',{name:/Edit Ava Chen · South/})[method]();await shot('active');
  await p.getByRole('button',{name:'Swap lanes'})[method]();await shot('moving');
  await p.context().close();
 }
});
