const fs = require('fs'), http = require('http'),path = require('path')
const {chromium} = require('/home/nvidia/ping/productive-ui/node_modules/playwright')
const comparison = require('../comparison.json'), config = require('../CONTEXT.json')
const entries = [{alias:'original',site:'original'},...comparison.entries]
const home = new URL(config.public_url).pathname
const out = path.join(__dirname,process.env.RUN||'replay')
const write=(f,data)=>{const dest=path.join(out,f); fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,typeof data==='string'||Buffer.isBuffer(data)?data:JSON.stringify(data,null,2))}
async function run(test) {
 const browser = await chromium.launch({headless:true,args:['--disable-gpu']})
 try{
 for(const {alias,site} of entries){
 if(process.env.ONLY&&!process.env.ONLY.split(',').includes(alias))continue
 const root=path.resolve(__dirname,'..',site)
 const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost')
 let file=path.join(root,decodeURIComponent(url.pathname))
 if(!file.startsWith(root+'/')){res.writeHead(404);res.end();return}
 if(fs.existsSync(file)&&fs.statSync(file).isDirectory()){
 if(!url.pathname.endsWith('/')){res.writeHead(301,{Location:url.pathname+'/'+url.search});res.end();return}
 file=path.join(file,'index.html')
 }
 fs.readFile(file,(err,data)=>{
 if(err){res.writeHead(404);res.end('not found');return}
 const type={html:'text/html',css:'text/css',js:'text/javascript',mjs:'text/javascript',json:'application/json',svg:'image/svg+xml',woff2:'font/woff2',csv:'text/csv',txt:'text/plain',png:'image/png',webp:'image/webp',jpg:'image/jpeg',md:'text/plain'}[file.split('.').pop()]||'application/octet-stream'
 res.writeHead(200,{'Content-Type':type+(/^(text|application\/json)/.test(type)?'; charset=utf-8':'')});res.end(data)
 })
 })
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const origin='http://127.0.0.1:'+server.address().port
 try{
 for(const [width,height] of comparison.viewports){
 if(process.env.WIDTH&&!process.env.WIDTH.split(',').includes(String(width)))continue
 const contexts=[],errors=[],base=alias+'-'+width+'/',save=(name,data)=>write(base+name,data)
 async function fresh(w=width,h=height){
  const ctx=await browser.newContext({viewport:{width:w,height:h},isMobile:w<500,hasTouch:w<500,locale:'en-US',timezoneId:'Europe/London',acceptDownloads:true})
  contexts.push(ctx);const p=await ctx.newPage();p.setDefaultTimeout(3000)
  p.on('pageerror',err=>errors.push(String(err)))
  p.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url().replace(origin,'')])})
  p.on('dialog',async d=>{errors.push([d.type(),d.message()]);await d.accept()})
  return p
 }
 async function snap(p,name,shot=true){
 await p.waitForTimeout(120)
 if(shot)await p.screenshot({path:path.join(out,base,name+'.png'),animations:'disabled'})
 let info=await p.evaluate(()=>({url:location.pathname+location.search+location.hash,dimensions:[innerWidth,innerHeight,document.documentElement.scrollWidth,document.documentElement.scrollHeight],text:document.body.innerText,controls:Array.from(document.querySelectorAll('button,summary,input,textarea,select,a,[role=button]')).map((el,i)=>{let r=el.getBoundingClientRect();return {i,tag:el.tagName,id:el.id,title:el.title,aria:el.ariaLabel,label:el.innerText,href:el.getAttribute('href'),value:el.value,type:el.type,disabled:el.disabled,box:[r.x,r.y,r.width,r.height].map(Math.round)}})}))
 info.accessibility=await p.locator('body').ariaSnapshot()
 save(name+'.json',info);return info
 }
 try{const p=await fresh();await p.goto(origin+home);await p.evaluate(()=>document.fonts.ready);await test({p,alias,base,width,height,origin,home,fresh,save,snap,dir:path.join(out,base),errors})}
 catch(error){save('failure.txt',error.stack);console.error(base,error.stack);process.exitCode=1}
 finally {save('events.json',errors);for(const c of contexts)await c.close()}
 }
 }finally {server.closeAllConnections();await new Promise(resolve=>server.close(resolve))}
 }
 }finally{await browser.close()}
}
module.exports={run,write,home,out,entries}
if(require.main===module)run(async({p,snap,base})=>{let r=await snap(p,'entry');console.log(base,r.dimensions,r.accessibility)})
