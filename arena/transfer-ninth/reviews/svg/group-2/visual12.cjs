globalThis.setNative=async (name,txt)=>{
 const l=p.getByRole('combobox',{name,exact:true}),[x,y]=await rect(l)
 const choices=await l.getByRole('option').allInnerTexts(),idx=choices.indexOf(txt)
 if(idx<0)throw Error("option "+txt)
 if(m)await hit(x,y)
 else if(!await byTab(f=>f[0]==='select'&&f[6]<=x&&f[6]+f[8]>=x))throw Error("native focus")
 await key('Home')
 for(let k=0;k<idx;k++)await key('ArrowDown')
 if(m)await key('Enter')
 await wait(500)
 let displayed=await l.evaluate(n=>n.selectedOptions[0].innerText);note('native selector',name,txt,displayed)
 if(displayed!==txt)throw Error("native "+displayed+" not "+txt)
}
globalThis.settings26=async()=>{await button(/^export/i);await setNative('character set','basic');await setNative('wrap','# hash');await toSvg();await remaining()}
globalThis.vfinish=async()=>{if(await p.getByRole('combobox').count())await button(/^export/i);await settings26()}
await expr(async()=>{await settings26();for(let i of [1,2])await vrun('Z26',i)})
