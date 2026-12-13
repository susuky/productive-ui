const {run}=require('./env.cjs');
const code=process.argv[2]||'build1';
run(async ({page,width,mobile,shot,click})=>{
 const info=()=>page.evaluate(()=>Object.fromEntries(['#paper','#edit','#status','#identity','#warning','#place','.properties'].map(selector=>{
   const node=document.querySelector(selector), {x,y,width,height}=node.getBoundingClientRect();
   return [selector,[x,y,width,height,node.scrollHeight,node.clientHeight]];
 })));
 console.log(await info());await shot(code);
 if (mobile){await click('#show-list');await shot(code+'-list');}
 await click('#list button:nth-child(2)');
 await page.locator('[name=x]').fill('76');
 await page.locator('[name=x]').press('Enter');
 await shot(code+'-issue');console.log(await info());
 await click('#place');await shot(code+'-placed');
});
