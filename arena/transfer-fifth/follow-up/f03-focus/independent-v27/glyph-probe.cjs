const {run,U}=require('./common.cjs')
run({glyphProbe:async t=>{
let {open,point,abs,loc,p,act,key,k,mark,read,drag}=t;await open(U)
let hit=await abs(31,166)
for(let i=1;i<=3;i++){
await point(hit);let a=await mark('tap'+i); console.log(t.width,i,a.selected,a.focus,a.text,a.cursor)}
await t.shot('three');await key('Home');await key('ArrowRight');let z=await mark('arrow');console.log(t.width,'afterArrow',z.focus,z.text,z.selected)
await point(await abs(50,166),2);let b=await mark('dbl',true);console.log(t.width,'dbl',b.focus,b.text,b.cursor);await key('End');await key('Shift+ArrowLeft');let q=await mark('sel',true)
if(t.width===320)console.log('SEL',await p.evaluate(()=>[...document.querySelectorAll('#svgroot *')].filter(e=>e.tagName==="line"||e.tagName==="path"||e.tagName==="rect").filter(e=>getComputedStyle(e).display!='none').map(e=>[e.outerHTML.slice(0,180)]).slice(-18)))
await k.type('Ru');let c=await mark('type'); console.log(t.width,c.text,c.objects.coast.content,c.objects.pool?.content,c.history)
}})