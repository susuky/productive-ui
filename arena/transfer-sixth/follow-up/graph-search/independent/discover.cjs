const {test,save}=require('./local.cjs')
test(process.argv[2],async ({start})=>{
 const {p,shot,body,errors}=await start(1440,900,process.argv[3])
 await shot('discovery')
 let ui=await p.locator('body').ariaSnapshot()
 save('discovery.json',{utc:new Date(),ui,errors})
 console.log(ui.slice(0,5500),errors)
})
