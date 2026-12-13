const fs=require('node:fs'), path=require('node:path'), {pathToFileURL}=require('node:url'),{chromium}=require('playwright')
process.chdir(__dirname)
const {aliases,sizes}=require('./group-input.json')
const fixture=path.resolve('../../original/samples/evening-shift.json')
const original=JSON.parse(fs.readFileSync(fixture))
const url=a=>pathToFileURL(path.resolve('../../',a,'index.html')).href
const save=(file,v)=>fs.writeFileSync(file,JSON.stringify(v,null,2)+'\n')
async function run(fn){
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||chromium.executablePath(),headless:true,args:['--disable-gpu','--disable-background-networking']})
 try{await fn(b)}finally{await b.close()}
}
async function settle(p){await p.evaluate(()=>document.fonts.ready.then(()=>true));await p.waitForTimeout(320)}
async function open(b,a,[width,height],entry=url(a)){
 const mobile=width<500
 const c=await b.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1,locale:'zh-TW',offline:true,acceptDownloads:true})
 const p=await c.newPage();p.setDefaultTimeout(2000);await p.goto(entry);await settle(p);return p
}
const snap=p=>p.locator('body').ariaSnapshot()
module.exports={fs,path,aliases,sizes,fixture,original,url,save,run,settle,open,snap}
