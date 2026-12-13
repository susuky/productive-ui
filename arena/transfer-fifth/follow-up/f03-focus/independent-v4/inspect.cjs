const {launch,editor,screens,snapshot}=require('../../../private/svg/editor.cjs')
const site='../app/dist/editor'
async function active(p){return p.evaluate(()=>{let a=document.activeElement,trail=[];while(a){trail.push([a.tagName,a.id,a.value]);a=a.shadowRoot?.activeElement}return trail})}
async function inspect(b,size){
const run=await editor(b,site,size),{page:p}=run
try{
await run.open('sample.svg','block77')
console.log(size,await snapshot(p))
let controls=async()=>await p.evaluate(()=>Array.from(document.querySelectorAll('[id]')).filter(n=>/class|undo|redo|ident|text|attr|obj_id|elem_id/i.test(n.id)&&n.getBoundingClientRect().width).map(n=>[n.id,n.tagName,Math.round(n.getBoundingClientRect().x),Math.round(n.getBoundingClientRect().y),n.tabIndex,n.shadowRoot?.querySelector('input')?.outerHTML.slice(0,100)]))
console.log('opened',await active(p),await controls())
await run.act('#tool_undo');await run.settle();console.log('undo',await active(p),(await snapshot(p)).history)
await run.act('#tool_redo');await run.settle();console.log('redo',await active(p),(await snapshot(p)).history)
await run.shape('dot91')
console.log('selected',await active(p),await controls())
await p.keyboard.press('Tab');await run.settle(); console.log('tab',await active(p),(await snapshot(p)).selected)
await p.screenshot({path:'inspect-'+size[0]+'.png'})
let seen=[];for(let i=0;i<16;i++){await p.keyboard.press('Tab');seen.push(await active(p))}console.log('next',JSON.stringify(seen))
}catch(e){console.log(e.message);await p.screenshot({path:'inspect-err-'+size[0]+'.png'})}
finally{await p.context().close()}}
;(async()=>{let b=await launch();try{for(const s of screens)await inspect(b,s)}finally{await b.close()}})()
