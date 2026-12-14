const {run}=require('./run.cjs');
run(async({page,loc,tap,shot,phone,assert})=>{
 const filter=async key=>phone?loc('#status').selectOption(key):tap('[data-view='+key+']');
 const picked=async()=>phone?loc('#status').inputValue():loc('nav [aria-pressed=true]').getAttribute('data-view');
 for (const [key,num] of [['returned',2],['partial',1],['late',2],['all',8],['current',6]]) {
   await filter(key);assert.equal(await loc('#loans tr').count(),num);
 }
 await filter('late');await shot('final-overdue');
 await loc('#search').fill('pena');assert.equal(await loc('#loans tr').count(),1);
 await tap('[data-loan=L-005] .return');await loc('#empty').waitFor();await tap('#undo');
 await loc('[data-loan=L-005] .return').waitFor();
 assert.equal(await picked(),'late');assert.equal(await loc('#search').inputValue(),'pena');
 await loc('#search').fill('nothing');await tap('#reset');assert.equal(await loc('#loans tr').count(),8);
 await loc('#search').fill('陳雨安');assert.equal(await loc('#loans tr').count(),1);
 await loc('#search').fill('Jamie');await shot('final-jamies');
 console.log('all status counts, filtered return + undo, accent-insensitive search, reset, CJK pass');
});
