const {run,U,A}=require('./common.cjs')
run({ptprobe:async t=>{
let {open,act,point,abs,k,key,read,mark,mobile,drag,p}=t
await open(U)
console.log(t.width,await p.evaluate(()=>['pool','coast','fern','orchid'].map(id=>{let e=document.getElementById(id);return[id,e.getNumberOfChars(),e.textContent,e.getStartPositionOfChar(0).x]})))
await act("#tool_text");await point(await abs(43,165));let a=await mark("begin");await point(await abs(78,165));let b=await mark("single",true)
await drag(await abs(18,165),await abs(80,165));let c=await mark("drag",true);await point(await abs(47,165),2);let d=await mark("double",true)
console.log(t.width,[a,b,c,d].map(s=>[s.text.slice(1),s.focus,s.cursor]))
if(t.width===320)console.log(await p.evaluate(()=>document.querySelector('#text_cursor')?.parentElement.outerHTML.slice(-1800)))
await k.type("AZ");let r=await mark("change");console.log(t.width,r.text,r.objects.pool?.content)
await t.download('point')
}})