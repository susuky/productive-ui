const run=require('./run.cjs'),tools=require('./workflows.cjs'),assert=require('node:assert/strict'),fs=require('fs');
run(async({pg:p,width,phone,fresh})=>{
 const {hit,open,stat,native,visible,choose,save,pixels,assertSession,shot,paintGesture,dest}=tools(p,width,phone);
 await open('input/fixtures/harbor.png',!phone);
 let img=await native();
 await paintGesture('#canvas_minipaint',.18,.18,.88,.18);
 let a=await native();assert(a!==img);
 await hit('#proof-compare');await hit('#proof-first');
 await paintGesture('#canvas_minipaint',.13,.60,.90,.6);
 let b=await native();assert(a!==b);
 if(phone)await hit('#left_mobile_menu_button');
 await hit('#select');if(phone)await hit('#left_mobile_menu_button');
 if(phone){await hit('#mobile_menu_button');await p.waitForTimeout(300);}
 await hit('#layers .item:last-child .layer_name');
 await hit('#zoom_more');
 if(phone){await hit('#mobile_menu_button');await p.waitForTimeout(270);}
 await p.waitForTimeout(160);
 const before=await stat();
 console.log(width,'before compare',before.index,before.layer,before.tool,before.zoom);assert.equal(before.tool,'select');assert(before.zoom>1);
 await hit('#proof-compare');
 await hit('[data-view=before]');assert((await visible())===a,'pin with prior edit');await hit('[data-view=after]');assert((await visible())===b,'edit same layer');
 await hit('[data-view=split]');await paintGesture('#proof-slider',.5,.5,.655,.5);
 const n=Number(await p.locator('#proof-slider').getAttribute('aria-valuenow'));assert(Math.abs(n-157)<2);
 await shot('second');
 await hit('[data-view=before]');
 const png=await save('#proof-download','edited.png');
 await pixels(png,a,b,n);
 await hit('#proof-exit');
 await assertSession(before,'return to select, selected base image & zoom');
 console.log(width,'PASS pin after brush edit and further same-layer edit');
 const q=await fresh(),qt=tools(q,width,phone);
 try{
  const png=await q.evaluate(()=>{
   const c=document.createElement('canvas'); c.width=473;c.height=267;const x=c.getContext('2d');
   x.fillStyle='#7e3d68';x.fillRect(0,0,473,267);x.fillStyle='#ffea92';
   x.beginPath();x.arc(355,90,70,0,2*Math.PI);x.fill();x.fillStyle='#2f8a9a';x.fillRect(0,182,473,85);
   return c.toDataURL().split(',')[1];
  });
  const file=dest+'illustration.png';fs.writeFileSync(file,Buffer.from(png,'base64'));await qt.open(file);
  const old=await qt.native();await qt.hit('#proof-compare');await qt.hit('#proof-first');
  await qt.paintGesture('#canvas_minipaint',.05,.42,.94,.42);const updated=await qt.native();assert(old!==updated);
  await qt.hit('#proof-compare');await qt.paintGesture('#proof-slider',.5,.5,.603,.5);await qt.shot('other');
  const column=Number(await q.locator('#proof-slider').getAttribute('aria-valuenow'));
  const result=await qt.save('#proof-download','other.png');await qt.pixels(result,old,updated,column);
  console.log(width,'PASS other dimensions',column);
 }catch(e){await q.screenshot({path:dest+'other-fail.png'}); throw e}
 finally{await q.close()}
});
