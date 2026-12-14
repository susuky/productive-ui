import {run,dims,shot} from "./harness.mjs";
await run(async open=>{
 for(const [i,size] of dims.entries()){
  const p=await open(size,['#fixtures/workshop.sqlite','#fixtures/workshop.sql',''][i]);
  console.log(await p.locator('body').innerText());
  await shot(p,'initial-'+size[0]);
 }
});
