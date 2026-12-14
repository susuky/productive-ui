require('./try.cjs')(async({start,assert,fs})=>{
 const p=await start(320,480);
 const snapshot=async label=>{
  const data=await p.evaluate(()=>{
   const box=selector=>{
    const el=document.querySelector(selector);
    const {x,y,width,height}=el.getBoundingClientRect();
    return [x,y,width,height].map(Math.round)
   };
   return {viewport:[innerWidth,innerHeight],details:box('.details'),text:box('#target'),error:box('#problem'),approve:box('#approve'),overlay:box('#discard'),scroll:document.querySelector('.details').scrollTop};
  });
  console.log(label,JSON.stringify(data));
  return data;
 };
 await p.tap('#review');await p.tap('#approve');await p.tap('#skip');
 await p.fill('#target','第 {id} 第 {id}');await p.tap('#approve');
 await snapshot('malformed tour.progress');
 await p.waitForTimeout(250);await p.screenshot({path:'output/edge-invalid.png'});
 await p.setViewportSize({width:320,height:262});
 await p.waitForTimeout(250);
 const compact=await snapshot('supplementary compact 320x262');
 assert(compact.text[1]>=compact.details[1] && compact.text[1]+compact.text[3]<=compact.details[1]+compact.details[3]);
 await p.screenshot({path:'output/edge-small.png'});
 await p.setViewportSize({width:320,height:480});
 await p.tap('#skip');
 await p.tap('#discard [value="discard"]');
 await p.waitForFunction(()=>document.querySelector('#key').textContent==='tour.done');
 assert.equal(await p.innerText('#key'),'tour.done');
 await p.tap('#skip');await p.tap('#skip');
 assert.equal(await p.innerText('#key'),'lantern.story');
 await p.waitForTimeout(250);await p.screenshot({path:'output/edge-long.png'});
 await p.tap('#skip');await p.tap('#skip');await p.tap('#skip');
 assert.equal(await p.innerText('#result'),'7 still unfinished');
 await p.waitForTimeout(250);await p.screenshot({path:'output/end.png'});
 await p.tap('#return');
 await p.context().close();
});
