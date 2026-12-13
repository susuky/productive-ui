const {run,out,aliases,read,input}=require('./base.cjs')
run(async open=>{
for(const a of ['original/app',...aliases])for(const i of (a==='original/app'?[0]:[0,4])){
const {ctx,p}=await open(a,i)
const ui=await p.locator('body').ariaSnapshot()
out('explore/'+a+'-'+i+'.txt',ui)
await p.screenshot({path:'explore/'+a+'-'+i+'.png'})
console.log(a,i,ui)
await ctx.close()
}})
