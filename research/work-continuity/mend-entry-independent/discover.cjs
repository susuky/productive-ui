require('./runner.cjs')(async({page,context,ss,tree})=>{
 const p=await page(await context());await ss(p,'opening');await tree(p);
})
