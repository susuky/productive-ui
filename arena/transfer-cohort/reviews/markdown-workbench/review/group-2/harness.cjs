const fs=require('node:fs'),p=require('node:path'),http=require('node:http'),{chromium}=require('playwright')
const base=p.resolve(process.env.ROOT||p.resolve(__dirname,'../..'))
const out=p.resolve(process.env.OUT||__dirname)
const {groups,viewports}=JSON.parse(fs.readFileSync(p.join(base,'comparison.json'),'utf8'))
const group=groups.find(g=>g.group===Number(process.env.GROUP||p.basename(out).split('-')[1]))
const aliases=group.entries.map(e=>e.alias)
function write(name,body){let f=p.join(out,name);fs.mkdirSync(p.dirname(f),{recursive:true});fs.writeFileSync(f,typeof body==='string'||Buffer.isBuffer(body)?body:JSON.stringify(body,null,2)+'\n')}
const read=name=>fs.readFileSync(p.join(out,name),'utf8')
const delay=ms=>new Promise(r=>setTimeout(r,ms))
async function run(fn){
 const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.svg':'image/svg+xml','.jpg':'image/jpeg','.json':'application/json','.md':'text/markdown; charset=utf-8','.woff2':'font/woff2','.woff':'font/woff','.ttf':'font/ttf'}
 const httpd=http.createServer((req,res)=>{
  const [product,...rest]=decodeURIComponent(new URL(req.url,'http://localhost').pathname).slice(1).split('/')
  if(![...aliases,'original'].includes(product)){res.writeHead(404).end();return}
  const f=p.join(base,product,rest.join('/')||'index.html')
  if(!f.startsWith(p.join(base,product)+'/')){res.writeHead(404).end();return}
  fs.readFile(f,(err,data)=>{if(err)res.writeHead(404).end();else res.writeHead(200,{'Content-Type':mime[p.extname(f)]||'application/octet-stream'}).end(data)})
 })
 await new Promise(resolve=>httpd.listen(0,'127.0.0.1',resolve))
 const browser=await chromium.launch({headless:true})
 const url=id=>'http://127.0.0.1:'+httpd.address().port+'/'+id+'/index.html'
 async function open(id,w=1440,h=900,before){
   const ctx=await browser.newContext({viewport:{width:w,height:h},isMobile:w<600,hasTouch:w<600,acceptDownloads:true})
   const page=await ctx.newPage()
   page.setDefaultTimeout(2200)
   const issues=[]
   page.on('pageerror',e=>issues.push(e.message))
   page.on('response',resp=>{if(resp.status()>=400)issues.push([resp.status(),resp.url()])})
   await ctx.route('**/*',route=>route.request().url().startsWith('http://127.0.0.1:')?route.continue():route.abort())
   if(before)await before(page)
   await page.goto(url(id),{waitUntil:'load',timeout:12000});await delay(240)
   const shot=async name=>{await delay(260);const rel=name+'.png';fs.mkdirSync(p.dirname(p.join(out,rel)),{recursive:true});await page.screenshot({path:p.join(out,rel),animations:'disabled',caret:'hide'});return rel}
   return {page,ctx,issues,shot,body:()=>page.locator('body').ariaSnapshot()}
 }
 try{await fn({open,url,browser})}finally{await browser.close();httpd.close()}
}
module.exports={fs,p,run,write,read,delay,base,out,group,aliases,viewports}

