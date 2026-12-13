const {browserRun,save,path}=require('./base.cjs'),{fileFrom,originalDesktop}=require('./handoff.cjs')
const {pathToFileURL}=require("url")
browserRun(async b=>{
const file=fileFrom(originalDesktop('V08'),'chart')
let context=await b.newContext({offline:true,viewport:{width:1440,height:950}}),p=await context.newPage()
await p.goto(pathToFileURL(file).href);await p.evaluate(()=>document.fonts.ready.then(()=>true))
let data=await p.evaluate(()=>({type:document.contentType,root:document.documentElement.tagName,text:[...document.querySelectorAll('text')].map(t=>t.textContent),box:document.documentElement.getBoundingClientRect().toJSON(),paths:document.querySelectorAll('path,line,circle,rect,polygon').length}))
await p.screenshot({path:'chart/opened.png',fullPage:true})
save('chart/parsed.json',{file,data});console.log(data);await context.close()})
