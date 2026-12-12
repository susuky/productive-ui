require('./host.cjs')(async (browser,url)=>{
const ctx=await browser.newContext({viewport:{width:1440,height:900},locale:'en-US',acceptDownloads:true})
const p=await ctx.newPage();p.setDefaultTimeout(3000)
p.on('pageerror',e=>console.error(e))
let btn=(name)=>p.getByRole('button',{name}), snap=async n=>{await p.waitForTimeout(200); console.log(await p.locator('body').ariaSnapshot());if(n)await p.screenshot({path:'shots/'+n+'.png'})};
await p.goto(url)
let edit=btn(/^Edit Chairs/), notes=btn(/Edit notes for Chairs/), files=p.getByText('Files',{exact:true});
let ds=async tag=>{await p.waitForTimeout(150);console.log(await p.getByRole('dialog').ariaSnapshot());if(tag)await p.screenshot({path:'shots/'+tag+'.png'})}
await edit.click();await ds('edit');await p.getByLabel('Starts').fill('12:38');await ds()
await p.keyboard.press('Escape');await notes.click();await ds('notes');await p.locator('textarea:visible').fill('HOLD\n繁中輸入  ');await p.keyboard.press('Escape');await snap('drafts');await files.click(); console.log(await p.getByRole('banner').ariaSnapshot())
})
