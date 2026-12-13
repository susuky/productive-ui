const fs=require('node:fs')
const http=require('node:http')
const path=require('node:path')
const {chromium}=require('playwright')
const root=path.resolve(__dirname,'../..')
const sample=path.join(root,'original/samples/evening.json')
const read=file=>JSON.parse(fs.readFileSync(file,'utf8'))
const write=(file,obj)=>{fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,JSON.stringify(obj,null,2)+'\n')}
const aliases=read(root+'/comparison.json').groups.find(g=>g.group===3).entries.map(e=>e.alias)
const screens=read(root+'/review.json').viewports
const dirs=Object.fromEntries(aliases.map(a=>[a,path.join(root,a)]))
dirs.original=path.join(root,'original/app')
const delay=ms=>new Promise(r=>setTimeout(r,ms))
async function run(work) {
 const server=http.createServer((req,res)=>{
   let [,alias,...rest]=new URL(req.url,'http://127.0.0.1').pathname.split('/')
   if(!dirs[alias])return res.writeHead(404).end()
   const file=path.resolve(dirs[alias],decodeURIComponent(rest.join('/')))
   if(!file.startsWith(dirs[alias]+'/')||!fs.existsSync(file)||!fs.statSync(file).isFile()) return res.writeHead(404).end()
   res.writeHead(200,{'Content-Type':({'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.json':'application/json','.svg':'image/svg+xml','.woff2':'font/woff2'})[path.extname(file)]||'application/octet-stream'})
   fs.createReadStream(file).pipe(res)
 })
 await new Promise(res=>server.listen(0,'127.0.0.1',res))
 const base='http://127.0.0.1:'+server.address().port
 let browser
 try{
   browser=await chromium.launch({headless:true,args:['--disable-gpu']})
   const fresh=async(alias,size=screens[0],label='trial',opts={})=>{
    const [width,height]=size, mobile=width!==1440
    const ctx=await browser.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1,locale:'zh-TW',acceptDownloads:true,...opts})
    const p=await ctx.newPage()
    const dir=label+'/'+alias+'/'+width+'x'+height
    fs.mkdirSync(dir,{recursive:true})
    const log=(action,data={})=>fs.appendFileSync(dir+'/actions.jsonl',JSON.stringify({at:new Date().toISOString(),action,...data})+'\n')
    log('start',{alias,size})
    p.setDefaultTimeout(2800)
    p.on('dialog',async d=>{log('dialog',{kind:d.type(),message:d.message()});await d.accept()})
    p.on('pageerror',err=>log('pageerror',{message:err.message}))
    const settle=async(ms=320)=>{await p.evaluate(()=>document.fonts.ready);await delay(ms);await p.evaluate(()=>document.fonts.ready)}
    const state=async()=>p.evaluate(()=>{
      const n=document.activeElement,has=n&&n!==document.body
      return {scroll:[window.scrollX,window.scrollY],extent:[document.documentElement.scrollWidth,document.documentElement.scrollHeight],focus:has?{role:n.getAttribute('role')||n.tagName,text:n.innerText?.trim().slice(0,65),placeholder:n.placeholder,value:n.type==='file'?undefined:n.value,checked:n.checked,box:[n.getBoundingClientRect().x,n.getBoundingClientRect().y,n.getBoundingClientRect().width,n.getBoundingClientRect().height].map(Math.round)}:null}
    })
    const dump=async(name,display=false)=>{
      const ui=await p.locator('body').ariaSnapshot()
      const s=await state()
      fs.writeFileSync(dir+'/'+name+'.txt',JSON.stringify(s)+'\n'+ui+'\n--- visible ---\n'+await p.locator('body').innerText())
      if(display)console.log(alias,name,JSON.stringify(s),'\n'+ui)
      return ui
    }
    const shot=async(name,display=false)=>{
      await settle()
      await p.screenshot({path:dir+'/'+name+'.png'})
      log('screenshot',{name,...await state()})
      return dump(name,display)
    }
    const url=base+'/'+alias+'/index.html'
    await p.goto(url)
    await settle()
    return {p,ctx,alias,size,mobile,dir,log,settle,state,dump,shot,url,width,height}
   }
   await work({browser,base,fresh})
 }finally{if(browser)await browser.close();server.closeAllConnections();server.close()}
}
module.exports={fs,path,run,aliases,screens,sample,read,write,delay,root}
