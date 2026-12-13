const {run,names,sizes,read,write,intake,data: d,path,fs}=require('./env.cjs')
const {versions,tap,choose,controls,find}=require('./nav.cjs')
const intro=/^(?:Versions(?: \(Alt\+V\))?|Save or compare versions)$/i
const upload=/(?:Import|Open) JSON/i,exporter=/(?:Export|Download) JSON/i,close=/^Close(?: versions)?$/i
const first=/(^|\s)[#v]1\b/, second=/(^|\s)[#v]2\b/
async function snapshot(q,s,shot=true){
 await q.wait(110)
 if(shot) await q.shot(s)
 const info={title:await q.page.title(),aria:await q.aria(),body:await q.page.locator('body').innerText(),visible:await controls(q)}
 write(q.prefix+'/'+s+'.json',info)
 return info
}
async function ensurePanel(q){
 if(await find(q,intro))await versions(q)
 if(await find(q,/^Back to versions/i)&&!(await find(q,exporter)))await tap(q,/^Back to versions/i)
}
async function leave(q){
 if(await find(q,/^Back to versions/i)&&!(await find(q,close)))await tap(q,/^Back to versions/i)
 if(await find(q,close))await tap(q,close)
}
async function put(q,s,text,append=false){
 await q.point(48,130,'ordinary editor click/tap')
 await q.page.keyboard.press(append?'Control+End':'Control+a')
 await q.page.keyboard.insertText(text)
 const info=await snapshot(q,s+'-first-input')
 q.log.push({action:s+' first input',text,body:info.body,title:info.title})
 return info
}
async function save(q,s,text){
 await ensurePanel(q)
 const inp=(await controls(q)).find(e=>e[0]==='INPUT'&&e[6]==='ok')
 if(!inp)throw Error('no visible version name')
 await q.point(inp[4],inp[5],'first version name tap')
 await q.page.keyboard.insertText(text)
 const info=await snapshot(q,s+'-name')
 q.log.push({action:s+' first name input',text,aria:info.aria.split('\n').filter(s=>s.includes('textbox'))})
 if(q.phone)await tap(q,/Save version$/i)
 else {await q.page.keyboard.press('Enter');await q.wait()}
 await snapshot(q,s+'-saved')
}
async function download(q,s,matcher){
 const [dl]=await Promise.all([q.page.waitForEvent('download',{timeout:3600}),tap(q,matcher)])
 const dest=q.prefix+'/downloads/'+s+'/'+dl.suggestedFilename()
 await dl.saveAs(dest)
 const raw=fs.readFileSync(dest),content=new TextDecoder('utf-8',{fatal:true}).decode(raw)
 const entry={suggested:dl.suggestedFilename(),file:dest,bytes:raw.length,content}
 if(/\.json$/i.test(entry.suggested))entry.parsed=JSON.parse(content)
 if(/\.html?$/i.test(entry.suggested)){
   const page=await q.ctx.newPage()
   await page.setContent(content)
   entry.rendered=await page.locator('body').innerText()
   entry.preview=await page.locator('body').ariaSnapshot()
   await page.close()
 }
 write(q.prefix+'/'+s+'-download.json',entry);q.log.push({action:'download',dest})
 return entry
}
async function native(q,s,kind){
 await tap(q,/^Download$/i);await snapshot(q,s+'-menu',false)
 const got=await download(q,s,kind==='md'?/(^|\n)Markdown($|\n)/i:/(^|\n)HTML($|\n)/i)
 if(!await find(q,/^Download$/i)&&await find(q,/^Close/i))await tap(q,/^Close/i)
 return got
}
async function work(q,s){
 await ensurePanel(q)
 return download(q,s,exporter)
}
async function importFile(q,s,file,how='accept'){
 await ensurePanel(q);await choose(q,upload,path.resolve(file))
 await snapshot(q,s+'-prompt')
 if(how==='cancel')await tap(q,/^Cancel$/)
 if(how==='accept')await tap(q,/^Replace/)
 await snapshot(q,s+'-received-first')
}
async function scroll(q,s,x,y,dy){
 const cd=await q.ctx.newCDPSession(q.page)
 const touch=async(type,ys)=>cd.send('Input.dispatchTouchEvent',{type,touchPoints:ys.map(y=>({x,y}))})
 await touch('touchStart',[y])
 for(let i=1;i<=6;i++){await touch('touchMove',[y-Math.round(i*dy/6)]);await q.page.waitForTimeout(35)}
 await touch('touchEnd',[]);await cd.detach()
 q.log.push({action:'finger scroll',x,y,dy});await q.wait(320)
 await snapshot(q,s+'-scrolled')
}
async function inspect(q,s){
 await snapshot(q,s+'-comparison')
 if(await find(q,/^Show all lines$/)) {await tap(q,/^Show all lines$/);await snapshot(q,s+'-all-lines')}
 if(q.phone&&s==='A'&&(q.h===480&&q.name!=='X05'||q.h===568&&q.name==='X02'||q.h===568&&q.name==='X09'))await scroll(q,s,140,q.h-90,130)
}
async function restore(q,s,exact=false){
 await tap(q,/^Restore/)
 await snapshot(q,s+'-restored')
 if(exact){await native(q,s+'-restored','md');await q.point(56,125,'return to editor for normal Undo')}
 await q.page.keyboard.press('Control+z')
 q.log.push({action:'one Control+z',s})
 await snapshot(q,s+'-undo')
 if(exact)await native(q,s+'-undo','md')
}
async function job(fresh,name,size,dir,fn){
 const q=await fresh(name,size,dir)
 try{await fn(q)}
 catch(e){
  console.error('failure',dir,String(e).slice(0,245))
  write(dir+'/failure.txt',e.stack);await snapshot(q,'first-failure')
 }finally{await q.close()}
}
module.exports={run,names,sizes,read,write,intake,d,path,fs,versions,tap,choose,controls,find,snapshot,ensurePanel,leave,put,save,download,native,work,importFile,scroll,inspect,restore,job,intro,upload,exporter,close,first,second}
