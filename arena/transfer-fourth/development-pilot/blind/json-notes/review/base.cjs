const { chromium }=require("playwright"), fs=require("node:fs"), path=require("node:path"), {pathToFileURL}=require("node:url"), util=require('node:util')
const {viewports}=require('../state.json'), expected=require('../judging-input.json'), input=path.resolve('judging-input.json'), order=['P04','P03']
const phase=process.argv[2]||'first', root=path.join('review',phase)
const save=(file,obj)=>{fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,typeof obj==='string'?obj:JSON.stringify(obj,null,2)+'\n')}
async function scene(b,a,[w,h],sub='',fn){
 const touch=w<800, c=await b.newContext({viewport:{width:w,height:h},hasTouch:touch,isMobile:touch,locale:'zh-TW',acceptDownloads:true,offline:true}), p=await c.newPage()
 const d=path.join(root,a,w+'x'+h+sub), records=[], log=(event,data)=>{records.push({event,data});save(d+'/trace.json',records)}, shot=async name=>{await p.waitForTimeout(170);await p.screenshot({path:d+'/'+name+'.png'})}
 p.setDefaultTimeout(2600)
 p.on('pageerror',err=>log('pageerror',err.message))
 try{
 await p.goto(pathToFileURL(path.resolve(a,'index.html')).href);await p.waitForTimeout(220)
 const act=async(l,opt={})=>{if(touch)await l.tap(opt);else await l.click(opt)}
 const btn=(x)=>p.getByRole('button',{name:x,exact:typeof x==='string'}),txt=(x)=>p.getByText(x,{exact:typeof x==='string'})
 const aria=async()=>await p.locator('body').ariaSnapshot()
 const key=k=>p.keyboard.press(k), add=v=>p.keyboard.insertText(v), type=v=>p.keyboard.type(v,{delay:22})
 await fn({a,w,h,d,touch,c,p,log,shot,act,btn,txt,aria,key,add,type})
 }catch(e){log('browser script error',e.stack);console.log(d,e.message.slice(0,500));await shot('stopped');save(d+'/stopped.txt',await p.locator('body').ariaSnapshot())} finally{await c.close()}
}
async function play(fn){const b=await chromium.launch({headless:true});try{await fn(b)}finally{await b.close()}}
module.exports={play,scene,order,viewports,input,save,expected,util,fs,root,path}

