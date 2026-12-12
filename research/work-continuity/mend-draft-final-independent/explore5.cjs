require('./host.cjs')(async (browser,url)=>{
const ctx=await browser.newContext({viewport:{width:1440,height:900},locale:'en-US',acceptDownloads:true})
const p=await ctx.newPage();p.setDefaultTimeout(3000)
p.on('pageerror',e=>console.error(e))
let btn=(name)=>p.getByRole('button',{name}), snap=async n=>{await p.waitForTimeout(200); console.log(await p.locator('body').ariaSnapshot());if(n)await p.screenshot({path:'shots/'+n+'.png'})};
await p.goto(url)
let edit=btn(/^Edit Chairs/), notes=btn(/Edit notes for Chairs/), files=p.getByText('Files',{exact:true});
let ds=async tag=>{await p.waitForTimeout(150);console.log(await p.getByRole('dialog').ariaSnapshot());if(tag)await p.screenshot({path:'shots/'+tag+'.png'})}
let get=async n=>{await files.click();let pending=p.waitForEvent('download');await btn(/Save workspace/).click();await (await pending).saveAs('downloads/'+n+'.json')}

let hdr=async()=>console.log(await p.getByRole('banner').ariaSnapshot(),await p.getByRole('article').filter({hasText:'Chairs, stools'}).first().ariaSnapshot());
await notes.click();await p.getByLabel('Handover notes').fill('  取件說明\n請保留\n');await p.keyboard.press('Escape');await hdr()
await btn(/^Resume 1|^Resume draft$/).first().click();await ds();await btn(/^Save note/).click();await get('check-space');await hdr()
await edit.click();await p.getByLabel('Starts').fill('12:38');await btn(/^Save$/).click();await hdr()
await get('check-time');await btn(/^Undo last/).click();await hdr()
await p.setViewportSize({width:320,height:480});await edit.click();await ds('small-original');console.log(await p.getByLabel('Starts').evaluate(e=>[e.type,e.inputMode,e.value]));await p.getByLabel('Starts').fill('12:35');await ds('small-probe')
})
