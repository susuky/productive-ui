const {run}=require('./host.cjs');
const {enlargeText}=require('../guide/scripts/text-enlargement.mjs');
run(async make=>{
const {p,tap,shot,choose}=await make(320);await choose(()=>tap('#proof-open'),'input/fixtures/harbor.png');await tap('#proof-toggle');await tap('#proof-toggle');
await p.evaluate(enlargeText,2);
console.log(await p.evaluate(()=>['#proof','#proof-size','#proof-frame','#proof-views'].map(k=>{const e=document.querySelector(k),s=getComputedStyle(e);return [k,s.containerType,s.containerName,s.fontSize,s.width,s.height,s.display,s.gridTemplateColumns]})));
}).catch(console.error)
