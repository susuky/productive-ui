const {run}=require('./host.cjs');
run(async make=>{
 const t=await make(320);const {p,tap,shot,choose}=t;
 await choose(()=>tap('#proof-open'),'input/fixtures/harbor-draft.json');
 await tap('#proof-toggle');await tap('#proof-toggle');
 const styles=()=>p.evaluate(()=>['#proof-image','#proof-slider','#proof-line','#proof-line svg'].map(selector=>{
 const e=document.querySelector(selector),s=getComputedStyle(e);
 return [selector,e.getBoundingClientRect().toJSON(),s.display,s.opacity,s.visibility,s.zIndex,s.position,s.backgroundColor,s.color]
 }));
 await p.waitForTimeout(500);await shot('look1');console.log(await styles());
 await p.addStyleTag({content:'#proof-slider{z-index:4;isolation:isolate}#proof-line{z-index:6} #proof-image{position:relative;z-index:0}'});
 await p.waitForTimeout(150);await shot('look2');console.log(await styles());
 await p.addStyleTag({content:'#proof-image{opacity:.4} #proof-slider{background:rgba(100,0,0,.15)}'});
 await p.waitForTimeout(150);await shot('look3')
}).catch(console.error);
