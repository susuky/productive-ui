const {run,snapshot,shot,write,btn,log,dest}=require('./driver.cjs')
run(async({context,page})=>{const c=await context(), p=await page(c)
const show=async (tag)=>{const s=await snapshot(p,tag);console.log(s.slice(s.indexOf('link "MIT"')+5)||s)}
async function dl(name){await p.getByText('Files',{exact:true}).click();const job=p.waitForEvent('download');await btn(p,'Save workspace (.json)').click();const d=await job;await d.saveAs(dest(name+'.json'));const data=require(dest(name+'.json'));console.log(name,Object.keys(data),JSON.stringify(data).slice(0,3000),JSON.stringify(data).slice(-1200))}
await dl('base')
await btn(p,/^Edit notes for Chairs/).click()
await p.getByRole('textbox',{name:'Handover notes'}).fill('HOLD\n繁中便箋')
await btn(p,'Close notes').click()
await btn(p,/^Edit Chairs/).click()
await p.getByRole('textbox',{name:'Starts'}).fill('12:38')
await p.getByText('Session details & notes',{exact:true}).click()
await show('04-expanded')
await btn(p,'Close editor and keep draft').click()
await show('05-two')
await dl('inspect-two')
const p2=await page(await context());await p2.getByText('Files',{exact:true}).click();const wait=p2.waitForEvent('filechooser');await btn(p2,'Open workspace…').click();const picker=await wait;await picker.setFiles(dest('inspect-two.json'));await p2.waitForTimeout(200);const s=await snapshot(p2,'06-import'); console.log(s.slice(-1000))

})
