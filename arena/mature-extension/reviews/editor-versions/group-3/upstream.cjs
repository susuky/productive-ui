const {run,names,sizes,read,write,intake,d,path,fs,versions,tap,choose,controls,find,snapshot,ensurePanel,leave,put,save,download,native,work,importFile,scroll,inspect,restore,job,intro,upload,exporter,close,first,second}=require('./ops.cjs')
const {byTitle,loadFile}=require('./origprobe.cjs')
async function coords(q,kind){
 const p=q.page.getByText(kind,{exact:true}).last()
 const b=await p.boundingBox();if(!b)throw Error('Missing '+kind)
 const x=Math.round(b.x+b.width/2),y=Math.round(b.y+b.height/2)
 const hit=await p.evaluate((e,[x,y])=>{const el=document.elementFromPoint(x,y);return [e.contains(el),el?.tagName,el?.innerText?.slice(0,50)]},[x,y])
 return {x,y,kind,hit}
}
async function originalDownload(q,kind){
 if(!(await q.page.getByText(kind,{exact:true}).last().isVisible()))await byTitle(q,/^Download$/)
 const e=await coords(q,kind)
 const [dl]=await Promise.all([q.page.waitForEvent('download'),q.point(e.x,e.y,kind)])
 const file=q.prefix+'/downloads/'+dl.suggestedFilename()
 await dl.saveAs(file)
 const content=new TextDecoder('utf-8',{fatal:true}).decode(fs.readFileSync(file))
 write(q.prefix+'/'+kind+'.json',{e,file,content})
}
async function originalNarrow(q){
 await loadFile(q);await byTitle(q,/^Download$/)
 const a=await coords(q,'Markdown'),b=await coords(q,'HTML')
 await snapshot(q,'editing-menu')
 let received=false
 q.page.once('download',()=>{received=true})
 await q.point(a.x,a.y,'tap Markdown during editing')
 await q.wait(320)
 await snapshot(q,'tap')
 await byTitle(q,/^Reading Mode/)
 if(!await q.page.getByText('Markdown',{exact:true}).last().isVisible())await byTitle(q,/^Download$/)
 const c=await coords(q,'Markdown'),e=await coords(q,'HTML')
 await snapshot(q,'reading-menu')
 write(q.prefix+'/coverage.json',{viewport:[q.w,q.h],layout:await q.page.evaluate(()=>[innerWidth,innerHeight]),editing:[a,b],received,reading:[c,e]})
 await originalDownload(q,'Markdown')
 await originalDownload(q,'HTML')
}
async function desktop(fresh,q){
 await loadFile(q);await snapshot(q,'open')
 const original=q.name==='original/app'
 if(original){await originalDownload(q,'Markdown');await originalDownload(q,'HTML')}
 else {await native(q,'original','md');await native(q,'original','html')}
 await snapshot(q,'after-download')
 for (const [s,key] of [['reading',/^Reading Mode/],['night',/^Night Mode/],['spell',/^Spell Check/]]){
   await byTitle(q,key);await snapshot(q,s+'-once')
   const again=(await q.visible()).find(e=>key.test(e[2])&&e[6]==='ok')
   if(again)await byTitle(q,key);else await byTitle(q,/Editing Mode|Edit Mode|Light Mode|Turn off|Enable Spell/i)
   await snapshot(q,s+'-return')
 }
 await byTitle(q,/^Generate Shareable Link/i);await q.wait(370)
 const share=await snapshot(q,'share');const link=q.page.url()
 write(q.prefix+'/share-url.json',{link,dialogs:q.dialogs})
 console.log(q.name,'link',link.slice(0,65),q.dialogs.length)
 if(link.includes('#')){
   const other=await fresh(q.name,sizes[0],q.prefix+'/from-share',link)
   try{
    await snapshot(other,'opened')
    if(original)await originalDownload(other,'Markdown')
    else await native(other,'opened','md')
   }finally{await other.close()}
 }
 if(original){
  await byTitle(q,/Browser Save/)
  await snapshot(q,'save')
  if(await find(q,/^OK$/i)){await tap(q,/^OK$/i);await q.wait(400)}
  await put(q,'changed',d.baseline)
  await q.page.goto('http://review.local/index.html');await q.page.reload();await snapshot(q,'reload')
 }
}
if(require.main===module)run(async fresh=>{
 for(const name of ['original/app',...names]){
   const dir='upstream/'+name
   if(name==='original/app')await Promise.all(sizes.slice(1).map(size=>job(fresh,name,size,dir+'/'+size.join('x'),originalNarrow)))
   await job(fresh,name,sizes[0],dir+'/1440x900',q=>desktop(fresh,q))
 }
})
module.exports={originalNarrow,desktop}
