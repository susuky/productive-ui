module.exports=async({p,c,b,u,wait,shot,ui,context,get,newp,fs,assert})=>{
const row=p=>p.getByRole('article').filter({hasText:'Chairs, stools & small fixes'}).filter({has:p.getByRole("heading",{name:/Chairs/})}),dialog=p=>p.getByRole('dialog'), show=async(p)=>{await wait(80);console.log(await dialog(p).ariaSnapshot().catch(()=>p.locator("body").ariaSnapshot().then(s=>s.slice(-1800))))}
const HOLD='HOLD\n先留一張便箋。\n還在等下一位。', TEMP='TEMP', ORIG='Elliot will bring two clamps. Keep the oak stool for the 13:15 collection.'
await p.getByText('Files',{exact:true}).click();console.log(await p.getByRole('banner').ariaSnapshot());await p.getByText("Files",{exact:true}).click();await get(p,/Edit notes for Chairs/).click()
await show(p);await shot(p,'desk-notes')
await p.locator('textarea:visible').first().fill(HOLD)
await p.keyboard.press('Escape');await wait()
console.log(await row(p).ariaSnapshot())
await get(p,/Edit Chairs/).click();await show(p);await shot(p,'desk-sess')
await p.getByLabel('Starts',{exact:true}).fill('12:38')
await p.keyboard.press('Escape');await wait();console.log(await row(p).ariaSnapshot())
await shot(p,'desk-double');console.log((await p.locator('body').ariaSnapshot()).slice(-650))
}
