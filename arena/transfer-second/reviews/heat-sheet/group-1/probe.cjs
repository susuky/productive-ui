const {common}=require('./harness.cjs')
common(async({p,press,role,btn,snap,a,log,wait})=>{
const row=s=>btn(new RegExp(a==='Q03'?'^Edit [A-Z][a-z]+ [a-zA-Z]+ · '+s:'^(Edit Heat |[0-9] ).*'+s))
const diff=async(old)=>log((await snap()).split('\n').filter(x=>!old.split('\n').includes(x)).join('\n').slice(-2200))
const old=await snap()
await press(row('S001'));await diff(old)
await p.keyboard.press('Escape');await wait()
if(await row('S006').count()===0){await p.reload();await wait()}
await press(row('S006'));await diff(old)
await p.reload();await wait()
if(a==='Q08')await press(btn(/Move or swap .*S003/))
else if(a==='Q10') {await press(row('S003')); log((await snap()).split('\n').filter(x=>/move|swap/i.test(x)));if(await btn(/move|swap/i).count()===1)await press(btn(/move|swap/i))}
else await press(btn('Swap lanes'))
await diff(old)
},{run:'probe'})
