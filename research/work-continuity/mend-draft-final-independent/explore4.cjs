require('./host.cjs')(async (browser,url)=>{
const ctx=await browser.newContext({viewport:{width:1440,height:900},locale:'en-US',acceptDownloads:true})
const p=await ctx.newPage();p.setDefaultTimeout(3000)
p.on('pageerror',e=>console.error(e))
let btn=(name)=>p.getByRole('button',{name}), snap=async n=>{await p.waitForTimeout(200); console.log(await p.locator('body').ariaSnapshot());if(n)await p.screenshot({path:'shots/'+n+'.png'})};
await p.goto(url)
let edit=btn(/^Edit Chairs/), notes=btn(/Edit notes for Chairs/), files=p.getByText('Files',{exact:true});
let ds=async tag=>{await p.waitForTimeout(150);console.log(await p.getByRole('dialog').ariaSnapshot());if(tag)await p.screenshot({path:'shots/'+tag+'.png'})}
let get=async n=>{await files.click();let pending=p.waitForEvent('download');await btn(/Save workspace/).click();await (await pending).saveAs('downloads/'+n+'.json')}
await get('baseline')
await edit.click(); await p.getByLabel('Starts').fill('12:38');await btn(/Close editor/).click();await notes.click();await p.getByLabel('Handover notes').fill('HOLD\n繁中輸入  ');await p.keyboard.press('Escape');await get('explore-dual')
await p.reload(); await btn(/Resume 2/).click();await ds('list')
await p.reload();await btn(/Resume draft for Chairs/).click();await ds('row-resume')
await p.reload();await notes.click();await ds('notes-resume')
let q=await (await browser.newContext()).newPage();await q.goto(url)
await q.getByText('Files',{exact:true}).click();let picker=q.waitForEvent('filechooser');await q.getByRole('button',{name:/Open workspace/}).click();await (await picker).setFiles('downloads/explore-dual.json');await q.waitForTimeout(300)
console.log('IMPORTED',await q.getByRole('banner').ariaSnapshot(),await q.getByRole('dialog').count()?await q.getByRole('dialog').ariaSnapshot():'no dialog')
})
