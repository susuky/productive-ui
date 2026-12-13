const {fs,path,products,sizes,save,run,open,settle,snap,launch}=require('./harness.cjs')
const {btn,field,act,edit,select,exact,observe}=require('./ui.cjs'),{menu}=require('./menu.cjs'),{isDeepStrictEqual:eq}=require('util')
const parse=f=>JSON.parse(fs.readFileSync(f,'utf8'))
async function download(o,b,file){
 let {p}=o
 const [d]=await Promise.all([p.waitForEvent('download',{timeout:5000}),act(o,btn(p,b))])
 await d.saveAs(file)
 return d.suggestedFilename()
}
async function json(o,file){
 await menu(o);let n=await download(o,/^Export JSON/,file)
 if(await btn(o.p,/^Export JSON/).count())await o.p.keyboard.press('Escape')
 return parse(file)
}
async function importFile(o,file){
 await menu(o)
 let [chooser]=await Promise.all([o.p.waitForEvent('filechooser',{timeout:5000}),act(o,btn(o.p,/^Import JSON/))])
 await chooser.setFiles(file)
 await o.p.waitForTimeout(450)
 if(await btn(o.p,/^Export JSON/).count())await o.p.keyboard.press('Escape')
}
async function reopen(o){
 await o.p.close()
 o.p=await o.c.newPage()
 o.p.setDefaultTimeout(2600)
 await o.p.goto(o.url)
 await settle(o.p)
}
async function svg(o,file){
 await download(o,'SVG',file+'.svg')
 let viewer=await o.c.newPage()
 try{await viewer.goto(require('url').pathToFileURL(path.resolve(file+'.svg')).href);await viewer.setViewportSize({width:820,height:1150});await settle(viewer);await viewer.screenshot({path:file+'-viewer.png',timeout:3000})}finally{await viewer.close()}
}
async function print(o,file){await act(o,btn(o.p,'Print'));await settle(o.p);await o.p.pdf({path:file+'.pdf',preferCSSPageSize:true,printBackground:true,displayHeaderFooter:false,scale:1})}
module.exports={parse,eq,download,json,importFile,reopen,svg,print}
if(require.main===module)run(async b=>{
 const folder=process.argv[2]||'flow', allowed=process.argv.slice(3)
 for(let a of products){
  if(allowed.length&&!allowed.includes(a))continue
  const dir=folder+'/'+a+'/', log={};fs.mkdirSync(dir,{recursive:true})
  let o={a,...await open(b,a,sizes[0])}, phone=null,t=null,stage='開始',n=0
  async function step(label,callback,r=o){stage=label;try{let v=await callback();log[label]=v??true;return v}catch(e){let path=dir+'failure-'+ ++n;save(path+'.txt',String(e.stack));log[label]={error:e.message.split('\n')[0],path};console.log(a,label,log[label]);await snap(r.p,path+'-ui').catch(()=>{});return null}finally{save(dir+'steps.json',log)}}
  try{
   let expected=parse('../../../original/sample.json'), labels=expected.pages[0].stickers
   await step('original',async()=>eq(await json(o,dir+'initial.json'),expected))
   Object.assign(labels[1],{x:111,y:16,text:'Studio pass · team B'})
   await step('exact',async()=>{await exact(o);await snap(o.p,dir+'exact');return observe(o)})
   await step('onlyStudio21',async()=>eq(await json(o,dir+'edited.json'),expected))
   await step('undo',async()=>{await edit(o,'Text','Draft A');await snap(o.p,dir+'draft');await act(o,btn(o.p,'Undo'));await snap(o.p,dir+'undo');return observe(o)})
   await step('guest',async()=>{await select(o,'Guest');await edit(o,'Width',87.5);await snap(o.p,dir+'guest');return observe(o)})
   labels[7].width=87.5
   await step('save',async()=>{await act(o,btn(o.p,'Save'));await snap(o.p,dir+'saved')})
   await step('reopen',async()=>{await reopen(o);await snap(o.p,dir+'reopened');return observe(o)})
   const project=await step('full',async()=>{let v=await json(o,dir+'project.json');return {match:eq(v,expected),counts:v.pages.map(x=>x.stickers.length)}})
   for(let s of ['Front','Spare']){
    if(s==='Spare')await step('switch',async()=>{await act(o,btn(o.p,s));await snap(o.p,dir+'spare')})
    await step(s+'SVG',async()=>svg(o,dir+s))
    await step(s+'PDF',async()=>print(o,dir+s))
   }
   phone=await launch();t={a,...await open(phone,a,sizes[4])}
   await step('freshPhone',async()=>{await snap(t.p,dir+'clean-phone');await importFile(t,dir+'project.json');await snap(t.p,dir+'imported');return observe(t)},t)
   await step('roundtrip',async()=>{const r=await json(t,dir+'roundtrip.json');return {sameAsSource:eq(r,parse(dir+'project.json')),sameAsExpected:eq(r,expected)}},t)
   await step('continue',async()=>{await select(t,'Guest');await edit(t,'X',109);await snap(t.p,dir+'continued');const r=await json(t,dir+'continued.json');labels[7].x=109;return {same:eq(r,expected),fields:await observe(t)}},t)
   console.log(a,JSON.stringify(log))
  }finally{if(t)await t.c.close();if(phone)await phone.close();await o.c.close()}
 }
})

