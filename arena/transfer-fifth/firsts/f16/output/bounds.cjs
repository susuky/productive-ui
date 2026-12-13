const run=require('./runner.cjs'),assert=require('node:assert/strict');
run(async(browser,url)=>{
const ctx=await browser.newContext({isMobile:true,hasTouch:true,viewport:{width:320,height:568}});
const p=await ctx.newPage();p.setDefaultTimeout(3000);
const outside=[];
p.on('request',r=>{if(!r.url().startsWith(url))outside.push(r.url())});
await p.goto(url);
const test=await p.evaluate(()=>{
let tested=0,combos=0;
const errors=[];
for(let trial=0;trial<120;trial++){
 const n=1+trial%8,dimensions=[],values=[];
 for(let k=0;k<n;k++){
  const nominal=(trial*711+k*617)%18000+85;
  const lower=(k*77+trial*9)%125-84;
  const upper=lower+((trial+k*293)%130);
  const direction=(k+trial)%3===0?1:-1;
  const mm=(trial+k)%2===1,scale=mm?1000:1;
  values.push({nominal,lower,upper,direction});
  dimensions.push({name:'Test',id:'id'+k,nominal:nominal/scale,upper:upper/scale,lower:lower/scale,direction,unit:mm?'mm':'µm'});
 }
 const observed=measure({dimensions}),limits=[];
 for(let mask=0;mask<2**n;mask++){
  let total=0;
  values.forEach(({nominal,lower,upper,direction},k)=>{total+=direction*(nominal+(mask&(1<<k)?upper:lower))});
  limits.push(total);combos++;
 }
 const nominal=values.reduce((v,x)=>v+x.nominal*x.direction,0);
 if(observed.n!==nominal||observed.min!==Math.min(...limits)||observed.max!==Math.max(...limits)||observed.span!==Math.max(...limits)-Math.min(...limits))errors.push(trial);
 tested++;
}
return {tested,combos,errors};
});
assert.equal(test.errors.length,0);
console.log('PASS all endpoint combinations against signed sum for mixed units:',test);
const drawing={id:'Very-long-example-label-north-#1',name:'An assembly where the longest ID has no spaces',dimensions:Array.from({length:13},(_,i)=>({id:'run-'+i,name:'Repeated label',direction:i%2?-1:1,nominal:502+i,lower:-10,upper:15+i,unit:'µm'}))};
await p.locator('nav [data-do=import]').tap();
await p.locator('#upload').setInputFiles({name:'many.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(drawing))});
await p.locator('dialog button[type=submit]').tap();
assert.equal(await p.locator('.part').count(),13);
assert.equal(await p.locator('.contributor').count(),13);
await p.locator('.contributor').last().tap();assert.equal(await p.locator('#part-id').inputValue(),'run-0');
await p.locator('#lower').fill('-28');
await p.locator('#upper').fill('38');
await p.locator('dialog button[type=submit]').tap();
assert((await p.locator('.contributor').first().innerText()).includes('run-0'));
await p.locator('#undo').tap();assert((await p.locator('.contributor').first().innerText()).includes('run-12'));
for(const width of [320,360,375,390,430,600,760,768,820,960,1024,1366]){
 await p.setViewportSize({width,height:640});
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
}
assert.deepEqual(outside,[]);
console.log('PASS 13 same-name dimensions, editing last ranked item, rerank, undo, 12 widths 320–1366 and zero external requests');
await ctx.close();
});
