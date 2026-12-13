const fs=require('node:fs'), path=require('node:path')
const {editor,launch,screens,snapshot}=require('../../../private/svg/editor.cjs')
const variants={test:path.resolve(__dirname,'../app/dist/editor'),first:'arena/transfer-fifth/firsts/f03/site',base:'arena/transfer-fifth/inputs/svg-palettes/app/dist/editor'}
const fixture=path.resolve(__dirname,'../../../private/svg/fixtures/tags.svg')
const state=async page=>({...await snapshot(page),...await page.evaluate(()=>{
const chain=[];let e=document.activeElement;while(e){chain.push(e.localName+'#'+(e.id||e.title||e.className||e.getAttribute('aria-label')||''));e=e.shadowRoot?.activeElement}
return {focus:chain, texts:Array.from(document.querySelectorAll('#svgcontent text'),el=>({id:el.id,text:el.textContent,markup:el.outerHTML}))}
})})
function out(dir,name){return path.join(__dirname,dir,name)}
function record(dir,name,data){fs.writeFileSync(out(dir,name),JSON.stringify(data,null,2)+'\n')}
async function run(label,kinds,sizes,action,file=fixture){
 const browser=await launch()
 try{
 for(const kind of kinds) for(const size of sizes) {
 const dir=[label,kind,size[0]].join('-')
 fs.mkdirSync(out(dir,''),{recursive:true})
 const errors=[],log={kind,size,events:[],errors}
 const env=await editor(browser,variants[kind],size,errors)
 const {page,open,settle}=env
 async function note(name,photo=false){
 await settle()
 const s=await state(page);log.events.push({name,...s});record(dir,'trace.json',log)
 if(photo)await page.screenshot({path:out(dir,name+'.png')})
 console.log(dir,name,s.focus.join('/'),s.selected,s.shapes.tag?.bbox[0],s.shapes.seal?.bbox[0],s.history.undo,s.history.redo,s.texts.map(t=>t.text).join(' '))
 return s
 }
 try{
 await open(file,'tag')
 await action({...env,env,kind,size,dir,log,note,browser})
 }catch(e){log.failure=e.message;console.error(dir,e.message.slice(0,450));await note('failed',true).catch(()=>{})}
 finally{await page.context().close();record(dir,'trace.json',log)}
 }
 }finally{await browser.close()}
}
module.exports={fs,path,editor,launch,screens,snapshot,variants,fixture,state,out,record,run}
