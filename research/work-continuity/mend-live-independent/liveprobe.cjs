const {run,snapshot,shot,write,btn,log,dest}=require('./driver.cjs')
run(async({context,page})=>{const c=await context(), p=await page(c)
const show=async (tag)=>{const s=await snapshot(p,tag);console.log(s.slice(s.indexOf('link "MIT"')+5)||s)}
const b=await page(c),cc=await page(c)
await btn(p,/^Edit Chairs/).click();await p.getByRole('textbox',{name:'Starts'}).fill('12:38')
await p.getByText('Session details & notes',{exact:true}).click();const an=p.getByRole('textbox',{name:'Session notes'});await an.fill('HOLD')
async function ns(text){await btn(b,/^Edit notes for Chairs/).click();const n=b.getByRole('textbox',{name:'Handover notes'});console.log('before: '+await n.inputValue());await n.fill(text);await btn(b,'Save note').click();await b.waitForTimeout(180);console.log('A',await an.inputValue())}
await ns('HOLD');await ns('FINAL')
await show('11-after-B')
await btn(p,'Save').click()
await cc.getByText('Files',{exact:true}).click();const dl=cc.waitForEvent('download');await btn(cc,'Save workspace (.json)').click();await(await dl).saveAs(dest('liveprobe.json'));const ws=require(dest('liveprobe.json')); console.log(ws.sessions[3],ws.history.map(s=>s[3].notes),ws.sessionDrafts,ws.noteDrafts)

})
