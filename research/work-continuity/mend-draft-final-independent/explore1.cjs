require('./host.cjs')(async (browser,url)=>{
const ctx=await browser.newContext({viewport:{width:1440,height:900},locale:'en-US',acceptDownloads:true})
const p=await ctx.newPage();p.setDefaultTimeout(3000)
p.on('pageerror',e=>console.error(e))
let btn=(name)=>p.getByRole('button',{name}), snap=async n=>{await p.waitForTimeout(200); console.log(await p.locator('body').ariaSnapshot());if(n)await p.screenshot({path:'shots/'+n+'.png'})};
await p.goto(url)
await snap('initial')
})
