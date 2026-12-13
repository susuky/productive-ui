const {run,names,sizes,read,write,intake,d,path,fs,versions,tap,choose,controls,find,snapshot,ensurePanel,leave,put,save,download,native,work,importFile,scroll,inspect,restore,job,intro,upload,exporter,close,first,second}=require('./ops.cjs')
const {announcement}=require('./env.cjs')
async function byTitle(q,pattern){
 const hit=(await q.visible()).find(e=>pattern.test(e[2])&&e[6]==='ok')
 if(!hit)throw Error('title: '+pattern+' '+JSON.stringify(await q.visible()))
 await q.point(hit[4],hit[5],String(pattern))
}
async function loadFile(q){
 const [fc]=await Promise.all([q.page.waitForEvent('filechooser'),byTitle(q,/Open from Disk/)])
 await fc.setFiles(announcement);await q.wait(300)
}
if(require.main===module)run(async fresh=>{
 await Promise.all(sizes.map(async size=>job(fresh,'original/app',size,'original-run/'+size.join('x'),async q=>{
  await snapshot(q,'first');console.log(size,'first',await q.page.evaluate(()=>[innerWidth,innerHeight]),JSON.stringify(await q.visible()))
  await loadFile(q)
  await snapshot(q,'opened')
  await byTitle(q,/^Download$/);const s=await snapshot(q,'menu')
  console.log(size,'menu',JSON.stringify(await q.visible()),s.aria.slice(-380))
 })))
})
module.exports={loadFile,byTitle}
