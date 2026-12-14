const run=require('./host.cjs');
run(async pageAt=>{
 const p=await pageAt(1440);
 for(let i=0;i<17;i++){
  await p.keyboard.press('Tab');
  console.log('tab',i+1, await p.evaluate(()=>[document.activeElement.id,document.activeElement.outerHTML.slice(0,140)]));
 }
 await p.close()
})
