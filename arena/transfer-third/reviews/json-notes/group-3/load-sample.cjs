const {entries,sizes,open,run,close}=require('./common.cjs')
const {UI}=require('./ui.cjs')
run(async browser=>{
 for (const {alias} of entries) {
 const p=await open(browser,alias,sizes[4])
 const u=new UI(p,alias,sizes[4],'traces')
 try{
 await u.load();await u.snap('loaded')
 console.log(u.key,(await p.getByRole('main').innerText()).slice(0,750))
 await u.act(u.b('Tree ▾'));console.log((await p.locator('body').ariaSnapshot()).slice(0,1100))
 }catch(e){await u.fail(e)}
 finally{await close(p)}
 }
})
