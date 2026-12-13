const pw=require('playwright'), fs=require('fs'), path=require('path'), http=require('http')
process.chdir(__dirname)
const read=f=>JSON.parse(fs.readFileSync('../../../'+f+'.json'))
const aliases=read('comparison').groups.find(g=>g.group===1).entries.map(x=>x.alias),sizes=read('review').viewports
const serve=http.createServer((req,res)=>{
 const [alias,...rest]=new URL(req.url,'http://localhost').pathname.slice(1).split('/')
 if(!aliases.includes(alias)||rest.some(f=>f==='..')) return res.writeHead(404).end()
 const name=path.join('../../..',alias,decodeURIComponent(rest.join('/'))||'index.html')
 const type=({js:'text/javascript',mjs:'text/javascript',css:'text/css',json:'application/json',html:'text/html',svg:'image/svg+xml',csv:'text/csv',png:'image/png',woff2:'font/woff2'})[name.split('.').pop()]||'application/octet-stream'
 fs.readFile(name,(e,b)=>e?res.writeHead(404).end():res.writeHead(200,{'Content-Type':type}).end(b))
})
const common=async(handler,options={})=>{
 await new Promise(ok=>serve.listen(0,'127.0.0.1',ok))
 const b=await pw.chromium.launch({args:['--disable-gpu']})
 try{
 for(const a of aliases.filter(a=>!options.which||options.which.includes(a))){
 const base='http://127.0.0.1:'+serve.address().port+'/'+a+'/index.html'
 const one=async([width,height])=>{
 const mobile=width<600
 const ctx=await b.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,acceptDownloads:true,locale:'en-US'})
 const p=await ctx.newPage()
 const id=a+'-'+width+'x'+height
 p.setDefaultTimeout(2400)
 const keys=p.keyboard, text=(name,exact=true)=>p.getByText(name,{exact}), role=(r,name,exact=true)=>p.getByRole(r,{name,exact}), btn=(name,exact=true)=>role('button',name,exact)
 const snap=()=>p.locator('body').ariaSnapshot(), inner=()=>p.locator('body').innerText(),wait=async(ms=180)=>p.waitForTimeout(ms)
 const log=(...xs)=>console.log(id,...xs)
 const shot=async(stage,dir='views')=>{fs.mkdirSync(dir,{recursive:true});await p.evaluate(()=>document.fonts.ready);await wait(410);const f=dir+'/'+id+'-'+stage;await p.screenshot({path:f+'.png'}); fs.writeFileSync(f+'.txt',await snap());fs.writeFileSync(f+'-inner.txt',await inner()); await p.locator('body').evaluate(el=>[window.scrollX,window.scrollY,window.innerWidth,window.innerHeight,document.documentElement.scrollWidth,document.activeElement?.tagName,document.activeElement?.innerText?.slice(0,60)]).then(x=>log(stage,x))}
 const press=async(l,k='Enter')=>{if(mobile)await l.tap();else await l.press(k);await wait(100)}
 const replace=async(l,v,commit='Enter')=>{if(mobile)await l.tap();else await l.focus();await keys.press('Control+a');await keys.type(v);if(commit)await keys.press(commit);await wait(125)}
 const run=async()=>{await p.goto(base,{waitUntil:'domcontentloaded'});await p.evaluate(()=>document.fonts.ready);await wait(380)}
 p.on('dialog',async d=>{log('dialog',d.message());await d.accept()})
 try{await run();await handler({a,b,p,ctx,base,mobile,id,text,role,btn,keys,snap,inner,log,wait,shot,press,replace,run,width,height,fs,path})}
 catch(e){log(String(e).slice(0,750));await shot('fail','errors/'+(options.run||'try1'));process.exitCode=1}
 finally{await ctx.close()}
 }
 const dims=options.dims||[sizes[0]]
 if(options.async)await Promise.all(dims.map(one));else for(const d of dims)await one(d)
 }
 }finally{await b.close();serve.close()}
}
module.exports={common,sizes,aliases}
