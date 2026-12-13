const assert=require('node:assert/strict');
require('./harness.cjs')(async({make,errors})=>{
const p=await make(390,660,true);
const results=await p.evaluate(()=>{
 let count=0;
 for(let k=0;k<128;k++){
   const rows=Array.from({length:5},(_,i)=>{
     const n=110+i*7+(k%13),lo=(k*11+i*7)%41-30,hi=lo+(i*k)%25,u=(k+i)%2?'mm':'µm',div=u==='mm'?1000:1;
     return {id:'p'+i,name:'test',unit:u,nominal:n/div,lower:lo/div,upper:hi/div,direction:((k>>i)&1)?1:-1}
   });
   const a=parseAssembly({id:'q',name:'P',dimensions:rows}),g=calculate(a);
   const values=Array.from({length:32},(_,mask)=>rows.reduce((v,r,i)=>v+r.direction*Math.round((r.nominal+(((mask>>i)&1)?r.upper:r.lower))*(r.unit==='mm'?1000:1)),0));
   if(Math.min(...values)!==g.min||Math.max(...values)!==g.max||g.impacts.reduce((x,y)=>x+y.span,0)!==g.span)throw Error('failed case '+k);
   count++;
 }
 return count;
});
assert.equal(results,128);console.log('128 five-part stacks, all 4096 endpoint combinations and span sums passed.');
assert.deepEqual(errors,[]);
});
