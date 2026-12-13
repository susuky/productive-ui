const {entries,sizes,open,run,close}=require('./common.cjs')
const {Compose}=require('./compose.cjs')
run(async browser=>{
 for (const {alias} of entries) await Promise.all([sizes[0],sizes[4]].map(async size=>{
 const p=await open(browser,alias,size)
 const u=new Compose(p,alias,size,'traces')
 try{
 await u.load();await u.expand();await u.change(4,7);await u.route();await u.expand()
 await u.select(7);await u.add();await u.snap('bookmark')
 console.log(u.key,(await p.getByRole('complementary').ariaSnapshot()).slice(0,1040))
 }catch(e){await u.fail(e)}
 finally{await close(p)}
 }))
})
