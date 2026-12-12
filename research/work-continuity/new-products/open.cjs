const {run,save}=require('./browser.cjs')
run(async({start,browser,pages})=>{
 for(const a of ['s','f','g']) {
  const {p,snap,ctx}=await start(a)
  await snap(a+'-start')
  console.log(a,await p.locator('body').ariaSnapshot())
  await ctx.close()
 }
 save('open.json',{pages,browser:browser.version()})
})
