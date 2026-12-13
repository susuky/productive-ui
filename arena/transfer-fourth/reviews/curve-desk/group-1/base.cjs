const {chromium}=require("playwright"),fs=require("fs"), path=require("path"), {pathToFileURL}=require('url')
const root=path.resolve(__dirname,"../.."), entries=require("../../comparison.json").groups.find(x=>x.group===1).entries, sizes=require("../../review.json").viewports, inputs=["standards","unknowns"].map(s=>path.resolve(root,"original/samples/"+s+".csv"))
const save=(file,x)=>{fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,typeof x==="string"?x:JSON.stringify(x,null,2))}
async function browserRun(fn){const srv=await require("./server.cjs")();let b=await chromium.launch({headless:true,args:['--disable-gpu']});b.host="http://127.0.0.1:"+srv.address().port+"/";try{await fn(b)}finally{await b.close();srv.close()}}
async function openProduct(b,e,sz,dir){
let phone=sz[0]<500,ctx=await b.newContext({viewport:{width:sz[0],height:sz[1]},hasTouch:phone,isMobile:phone,acceptDownloads:true,locale:'zh-TW'}),p=await ctx.newPage(),log=[]
p.setDefaultTimeout(2300)
fs.mkdirSync(dir,{recursive:true})
const record=(what,data)=>{let row={time:new Date().toISOString(),what,data};log.push(row);save(dir+"/actions.json",log)}
const wait=async(ms=190)=>{await p.evaluate(()=>document.fonts.ready.then(()=>true));await p.waitForTimeout(ms)}
const snap=async(label,img=true)=>{await wait(350);let tree=await p.locator('body').ariaSnapshot();save(dir+"/"+label+".txt",tree);let v=await p.evaluate(()=>({scroll:[scrollX,scrollY],width:document.documentElement.scrollWidth,active:document.activeElement.tagName,text:document.body.innerText}));record(label,v);if(img)await p.screenshot({path:dir+"/"+label+".png",animations:"disabled"});return tree}
const api={b,ctx,p,dir,record,wait,snap,phone,alias:e.alias,sz}
p.on("dialog",async d=>{record("dialog",d.message());await d.accept()})
await ctx.route("**/*",r=>r.request().url().startsWith(b.host)?r.continue():r.abort());await p.goto(b.host+e.entry)
await wait(400)
return api}
module.exports={browserRun,openProduct,save,sizes,inputs,entries,fs,path,root}
