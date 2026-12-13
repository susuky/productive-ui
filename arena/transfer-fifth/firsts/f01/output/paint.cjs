require('./harness.cjs')(async ({make,shot,audit,errors})=>{
  const p=await make();console.log(await p.locator('#gauge').innerText());
  for(let [width,height] of [[1366,870],[390,700],[320,568],[768,860],[800,900]]){
    await p.setViewportSize({width,height});await shot(p,'first'+width,true);
    await audit(p,'first'+width,width===1366||width===320);
  }
  console.log('errors',errors)
})
