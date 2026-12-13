const {fs,path,root,spec,order,nd,save,run,ctx,open,snap,btn,note,sleep,press,loadFile,selectNode,editNote}=require('./adapters.cjs')
const pass=process.argv[2]||'visual',filter=process.argv.slice(3)
async function trial(a,w,h){
 const f=pass+'/'+a+'/'+w+'x'+h+'-',c=await ctx(w,h);let p,step='open'
 try{
 p=await open(c,a);p.on('dialog',d=>{save(f+'dialog.txt',d.message());d.accept()})
 step='import';await loadFile(p,a,root+'/original/exhibit.dot')
 await sleep(p,2900);await snap(p,f+'initial')
 step='select';await selectNode(p,a,'review_design')
 let roles=await p.locator('body').ariaSnapshot()
 save(f+'relations.txt',roles)
 if(!/draft/i.test(roles)||!/print_queue/.test(roles)||!await note(p).count())throw Error('Need inspector locator')
 step='note';await editNote(p,a,nd);await sleep(p,3000);await snap(p,f+'edited')
 console.log(f,'OK',JSON.stringify(await note(p).inputValue()))
 }catch(e){save(f+'first-failure.txt',step+' '+e.stack);if(p)await snap(p,f+'issue');console.log(f,step,e.message.slice(0,280))}
 finally{await c.close()}}
run(async()=>{for(let a of order){if(filter.length&&!filter.includes(a))continue; for(let ix=0;ix<5;ix+=3)await Promise.all(spec.viewports.slice(ix,ix+3).map(v=>trial(a,...v)))}})

