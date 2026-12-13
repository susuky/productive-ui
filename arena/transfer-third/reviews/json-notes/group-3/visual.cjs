const {entries,sizes,open,run,close,fs,file}=require('./common.cjs')
const {Notes}=require('./notes.cjs')
const folder=process.env.STAGE||'visual'
fs.mkdirSync(file(folder),{recursive:true})
run(async browser=>{
 for (const {alias} of entries) {
 if(process.env.ONLY&&!process.env.ONLY.includes(alias)) continue
 await Promise.all(sizes.map(async size=>{
 if(process.env.SIZE&&!process.env.SIZE.includes(size.join('x')))return
 const p=await open(browser,alias,size)
 const u=new Notes(p,alias,size,folder)
 try{
 await u.snap('open')
 await u.load();await u.snap('initial')
 await u.expand();await u.change(4,7);await u.route()
 await u.bookmarks()
 await u.snap('active')
 console.log(u.key,(await p.getByRole('complementary').innerText()).replace(/\s+/g,' ').slice(0,125))
 }catch(e){await u.fail(e)}
 finally{await close(p)}
 }))
 }
})
