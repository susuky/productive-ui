const fs=require('node:fs'), path=require('node:path'),{pathToFileURL}=require('node:url'),{chromium}=require("playwright")
const root=path.resolve(__dirname,'../..')
const load=p=>JSON.parse(fs.readFileSync(path.resolve(root,p),'utf8'))
const input=['chicken-rice','egg-rice','tofu-soup','mushroom-omelet','lime-egg'].map((id,i)=>path.resolve(root,(i===4?'':'original/samples/')+id+'.json'))
const products=load('comparison.json').groups.find(g=>g.group==1).entries, sizes=load('review.json').viewports
const save=(name,j)=>fs.writeFileSync(name+'.json',JSON.stringify(j,null,2)+'\n')
async function settle(p,t=180){await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(t)}
async function snapshot(p,file){await settle(p);await p.screenshot({path:file+'.png'});fs.writeFileSync(file+'.txt',await p.locator("body").ariaSnapshot()+'\n\n'+await p.locator('body').innerText())}
async function open(b,v,size) {
 const [width,height]=size,mobile=width<500
 const c=await b.newContext({viewport:{width,height},hasTouch:mobile,isMobile:mobile,deviceScaleFactor:1,locale:'zh-TW',acceptDownloads:true,offline:true})
 const p=await c.newPage();p.setDefaultTimeout(2200)
 await p.goto(pathToFileURL(path.resolve(root,v.entry)).href)
 await settle(p)
 return p
}
async function run(fn){const b=await chromium.launch({headless:true,args:['--disable-gpu']});try{console.log('Chromium',b.version());await fn(b)}finally{await b.close()}}
module.exports={fs,path,root,load,products,sizes,input,settle,snapshot,open,run,save}
if(require.main===module)run(async b=>{for(const v of products){const p=await open(b,v,sizes[0]);console.log(v.alias,await p.locator('body').ariaSnapshot());await p.context().close()}})
