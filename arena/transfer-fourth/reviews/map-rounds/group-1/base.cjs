const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),url=require('url');
const ROOT=path.resolve(__dirname,'../..'), sample=path.join(ROOT,'original/samples/round.json'), entries=JSON.parse(fs.readFileSync(path.join(ROOT,'comparison.json'))).groups.find(g=>g.group===1).entries.map(e=>e.alias), sizes=JSON.parse(fs.readFileSync(path.join(ROOT,'review.json'))).viewports
const save=(p,o)=>{fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,typeof o==='string'?o:JSON.stringify(o,null,2)+'\n')}
const log=(p,o)=>{fs.mkdirSync(path.dirname(p),{recursive:true});fs.appendFileSync(p,JSON.stringify(o)+'\n')}
const settle=async(p,d=420)=>{await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(d)}
const aria=async p=>await p.locator('body').ariaSnapshot()
const snap=async(p,name,d=420)=>{await settle(p,d);await p.screenshot({path:name+'.png'});save(name+'.txt',await aria(p))}
const open=async(browser,alias,sz=0,pre=null)=>{
 const [width,height]=sizes[sz],c=await browser.newContext({viewport:{width,height},hasTouch:!!sz,isMobile:!!sz,deviceScaleFactor:1,locale:'zh-TW',offline:true,acceptDownloads:true})
 const p=await c.newPage()
 p.setDefaultTimeout(2600)
 if(pre)await pre(p)
 await p.goto(url.pathToFileURL(path.join(ROOT,alias==='original'?'original/app':alias,'index.html')).href)
 await settle(p)
 return p
}
const run=async f=>{const b=await chromium.launch({headless:true,args:['--disable-gpu']});try{await f(b)}finally{await b.close()}}
module.exports={fs,path,ROOT,sample,entries,sizes,save,log,settle,aria,snap,open,run}
