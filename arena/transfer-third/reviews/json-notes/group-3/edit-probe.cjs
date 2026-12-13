const {entries,sizes,open,run,close}=require('./common.cjs')
const {Edit}=require('./edit.cjs')
run(async browser=>{
 for (const {alias} of entries.slice(0,1)) await Promise.all([sizes[0],sizes[4]].map(async size=>{
 const p=await open(browser,alias,size)
 const u=new Edit(p,alias,size,'traces')
 try{
 await u.load();await u.expand();await u.change(4,7);await u.snap('value')
 await u.mode('Code');await u.snap('code')
 console.log(u.key,(await p.locator('body').ariaSnapshot()).slice(0,1450))
 }catch(e){await u.fail(e)}
 finally{await close(p)}
 }))
})
