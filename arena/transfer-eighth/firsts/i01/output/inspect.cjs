require('./runtime.cjs')(async({create,sizes,here})=>{
 for(const size of sizes){
   const [w,h]=size, p=await create(...size);
   const snap=async state=>p.screenshot({path:here('first-'+w+'-'+state+'.png')});
   await snap('call');
   if(w<900){
     await p.locator('#switch').tap();
     await snap('sheet');
     await p.locator('#rows .edit').first().tap();
     await snap('edit');
   }
   console.log('overflow',await p.evaluate(()=>Array.from(document.querySelectorAll('body *:not(svg)')).filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+1).map(e=>[e.id||e.className,e.scrollWidth,e.clientWidth]).slice(0,10)));
   await p.context().close()
 }
});
