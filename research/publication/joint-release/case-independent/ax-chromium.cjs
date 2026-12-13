const {chromium}=require('playwright'),fs=require('fs')
;(async()=>{const b=await chromium.launch({executablePath:chromium.executablePath(),headless:true})
try{
 const p=await b.newPage({viewport:{width:390,height:844}}), c=await p.context().newCDPSession(p)
 await p.goto('https://susuky.github.io/productive-ui/cases/?case=atlas&view=hrv-phone-12&mode=compare')
 const slider=p.locator('#reveal-position')
 const rows=[]
 async function record(step){
  await slider.focus()
  const nodes=(await c.send('Accessibility.getFullAXTree')).nodes
  const n=nodes.find(n=>n.role?.value==='slider')
  rows.push({step,role:n.role.value,name:n.name.value,value:n.value.value,valuetext:n.properties.filter(p=>p.name==='valuetext').map(p=>p.value.value),css:await p.locator('#product-shots').evaluate(e=>e.style.getPropertyValue('--reveal'))})
 }
 await record('initial')
 await slider.press('End');await record('end')
 await p.locator('button[data-mode=before]').click()
 await p.locator('button[data-mode=compare]').click()
 await record('reset')
 await p.reload();await record('reload')
 console.log(b.version(),rows)
 fs.writeFileSync(__dirname+'/aria-chromium-tree.json',JSON.stringify(rows,null,2)+'\n')
}finally{await b.close()}})().catch(e=>{console.log(e.message.slice(0,300));process.exitCode=1})
