require('./run.cjs')(async ({browser,base,phone,desktop})=>{
 for(const [type,viewport] of Object.entries({phone,desktop})){
  const p=await browser.newPage({viewport,hasTouch:true});
  await p.goto(base+'input/app/');
  await p.locator('#sample').tap();
  await p.waitForSelector('tbody tr');
  await p.screenshot({path:'output/before-'+type+'.png'});
  console.log(type,await p.evaluate(()=>Object.fromEntries(['.table','table','tr button','#editor','#save'].map(q=>{const {x,y,width,height}=document.querySelector(q).getBoundingClientRect();return [q,[x,y,width,height]]}))));
  await p.locator('#query').fill('jOrdan');
  await p.locator('tr button').tap();
  await p.locator('#checked').tap();
  await p.locator('#save').tap();
  await p.locator('#undo').tap();
  console.log(await p.locator('#summary').innerText(),await p.locator('#context').innerText());
  await p.close();
 }
})
