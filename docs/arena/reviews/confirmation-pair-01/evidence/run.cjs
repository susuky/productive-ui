const {chromium}=require('playwright')
const fs=require('node:fs'), path=require('node:path'), http=require('node:http')
const packet=JSON.parse(fs.readFileSync('review.json','utf8'))
const mode=process.argv[2]
const run=require('./'+mode+'.cjs')
const out='evidence/'
const logpath=out+mode+'.txt'
const note=(...args)=>{const line=args.map(x=>typeof x==='object'?JSON.stringify(x):x).join(' ')+'\n';fs.appendFileSync(logpath,line);process.stdout.write(line)}
const mime={'.svg':'image/svg+xml','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.woff2':'font/woff2','.html':'text/html','.png':'image/png','.ico':'image/x-icon'};
async function check(browser,side,v){
 const [width,height]=packet.viewports[v], touch=v==='short', id=side+'-'+v
 const base=path.resolve(path.dirname(packet.sides[side].entry))
 const server=http.createServer((req,res)=>{
   const route=decodeURIComponent(new URL(req.url,'http://localhost/').pathname)
   const filename=path.resolve(base,'.'+(route==='/'?'/index.html':route))
   if(!filename.startsWith(base+path.sep)){res.writeHead(404);return res.end()}
   const read=fs.createReadStream(filename)
   read.on('error',()=>{res.writeHead(404);res.end()})
   read.on('open',()=>{res.writeHead(200,{'Content-Type':mime[path.extname(filename)]||'application/octet-stream'});read.pipe(res)})
 })
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const url='http://127.0.0.1:'+server.address().port+'/'
 const fresh=()=>browser.newContext({viewport:{width,height},isMobile:touch,hasTouch:touch,acceptDownloads:true,locale:'en-US',timezoneId:'UTC'})
 const ctx=await fresh()
 const p=await ctx.newPage()
 p.setDefaultTimeout(2600)
 const log=(...args)=>note(id,...args)
 const wait=(ms=230)=>p.waitForTimeout(ms)
 const click=async l=>touch?l.tap():l.click()
 const txt=(str)=>p.getByText(str,{exact:typeof str==='string'})
 const role=(role,name)=>p.getByRole(role,{name,exact:typeof name==='string'})
 const b=name=>role('button',name)
 const enter=async l=>{await l.focus();await p.keyboard.press('Enter')}
 const key=(s)=>p.keyboard.press(s)
 const shot=async label=>{await wait();return p.screenshot({path:out+id+'-'+mode+'-'+label+'.png'})}
 const snap=async (l=p.locator('body'))=>l.ariaSnapshot()
 const geom=async()=>p.evaluate(()=>({inner:innerWidth,w:document.documentElement.scrollWidth,h:document.documentElement.scrollHeight}))
 const data=async (l,name)=>{let d=p.waitForEvent('download');await click(l);let file=await d,place=out+id+'-'+mode+'-'+name;await file.saveAs(place);return fs.readFileSync(place,'utf8')}
 const focus=async()=>p.evaluate(()=>{const el=document.activeElement;const r=el.getBoundingClientRect(),cs=getComputedStyle(el);return [el.getAttribute('aria-label')||el.title||el.innerText?.slice(0,36)||el.placeholder,cs.outline,cs.boxShadow,[r.x,r.y,r.width,r.height].map(Math.round)]})
 try{
   await p.goto(url)
   await wait(650)
   log('initial',await geom())
   await run({browser,p,ctx,fresh,url,side,id,touch,v,mode,log,wait,click,txt,role,b,enter,key,shot,snap,geom,data,focus})
 }catch(e){log('Error',e.message.slice(0,650),e.stack.split('\n').filter(l=>l.includes('.cjs')).slice(0,3));await shot('stop').catch(()=>{});log('visible controls', (await snap().catch(()=>'-')).slice(-2400))}
 finally{await ctx.close();server.closeAllConnections();await new Promise(resolve=>server.close(resolve))}
}
;(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true})
 note(packet.id,browser.version(),new Date().toISOString())
 try{for(const v of (mode==='inspect'?['desktop']:['desktop','short']))for(const side of ['A','B'])await check(browser,side,v)}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

