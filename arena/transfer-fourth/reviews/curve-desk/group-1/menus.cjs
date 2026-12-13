const {browserRun,openProduct,entries,sizes}=require('./base.cjs'),controls=require('./interact.cjs')
browserRun(async b=>{for(const e of entries){await Promise.all([sizes[0],sizes[4]].map(async sz=>{let x=await openProduct(b,e,sz,"menus/"+e.alias+"-"+sz[0]),c=controls(x),{p,snap,phone,alias}=x;try{
for(const [tag,regex] of [['file',/檔案$|範例分析/],['export',/^匯出( CSV|結果|)$/],['new',/^新增分析/],['chart',/^匯出圖表/]]){
let l=c.B(regex).first();if(!await l.count()||tag==='export'&&!['V02','V24'].includes(alias))continue
let init=await p.locator('body').ariaSnapshot();await c.trigger(l,tag);let tree=await snap(tag,false);console.log(x.dir,tag,tree.split("\n").filter(l=>!init.includes(l)).slice(-25).join("\n"))
await p.keyboard.press('Escape');await x.wait(120)
}}catch(err){console.log(x.dir,err.message)}finally{await x.ctx.close()}}))}})
