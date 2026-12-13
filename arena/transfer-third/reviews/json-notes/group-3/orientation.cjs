const {fs,file,entries,sizes,open,run,shot,close}=require('./common.cjs')
run(async browser=>{
 for (const {alias} of entries)for (const size of [sizes[0],sizes[4]]) {
 const p=await open(browser,alias,size)
 const s='traces/'+alias+'-'+size.join('x')+'-open'
 await shot(p,s)
 const info=await p.locator('body').ariaSnapshot()
 fs.writeFileSync(file(s+'.txt'),info)
 console.log(s+'\n'+info.substring(0,1000)+'\n'+(info.length>1000?info.slice(Math.max(info.length-600,1000)):''))
 await close(p)
 }
})
