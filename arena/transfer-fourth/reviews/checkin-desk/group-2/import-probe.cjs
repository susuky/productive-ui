const {run,out,aliases,read,input,settle}=require('./base.cjs')
run(async open=>{
for(const a of ['original/app',...aliases])for(const i of (a==='original/app'?[0]:[0,4])){
const {ctx,p,mobile}=await open(a,i)
const choose=p.waitForEvent('filechooser')
if(mobile)await p.getByRole('button',{name:/匯入/}).tap()
else{
for(let k=0;k<15;k++){await p.keyboard.press('Tab');if(await p.getByRole('button',{name:/匯入/}).evaluate(el=>el===document.activeElement))break}
await p.keyboard.press('Enter')
}
await (await choose).setFiles(input); await settle(p,500)
const ui=await p.locator('body').ariaSnapshot()
out('explore/'+a+'-'+i+'-received-first.txt',ui)
await p.screenshot({path:'explore/'+a+'-'+i+'-received-first.png'})
console.log(a,i,ui)
await ctx.close()
}})
