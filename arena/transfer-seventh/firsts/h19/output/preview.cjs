require('./harness.cjs')(async({create,snap})=>{
 for(const [w,h] of [[1440,900],[390,640],[320,480]]){
    const p=await create(w,h);await snap(p,'draft'+w);
    if(w<500){
     await p.locator('#pick-invoice').tap();
     await snap(p,'picker'+w);
     await p.locator('[data-id="INV-2403"]').tap();
     await p.locator('#pick-receipt').tap();await p.locator('[data-id="PAY-903"]').tap();
     await p.locator('#max').tap();await p.locator('#amount').blur();
     await snap(p,'ready'+w);
    }
    await p.context().close();
 }
});
