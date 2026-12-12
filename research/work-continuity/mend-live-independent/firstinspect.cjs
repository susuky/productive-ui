const {run,snapshot,shot,write,btn,log,dest}=require('./driver.cjs')
run(async({context,page})=>{const c=await context(), p=await page(c)
const show=async (tag)=>{const s=await snapshot(p,tag);console.log(s.slice(s.indexOf('link "MIT"')+5)||s)}
await p.getByText('Files',{exact:true}).click();console.log((await snapshot(p,'01-files')).slice(0,700))
await p.keyboard.press('Escape')
await btn(p,/^Edit notes for Chairs/).click()
await show('02-note')
await p.keyboard.press('Escape')
await btn(p,/^Edit Chairs/).click()
await show('03-edit')

})
