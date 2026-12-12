const {chromium}=require('playwright'),fs=require('node:fs'),http=require('node:http'),p=require('node:path')
const root=p.resolve(process.env.ROOT||p.join(__dirname,'../..')),out=p.resolve(process.env.OUT||__dirname)
const {viewports,groups}=JSON.parse(fs.readFileSync(p.join(root,'comparison.json'),'utf8')),group=groups.find(g=>g.group===1),ids=group.entries.map(e=>e.alias)
const handout=p.join(root,'original/handout.md'),text=fs.readFileSync(handout,'utf8')
const write=(name,body)=>{const f=p.join(out,name);fs.mkdirSync(p.dirname(f),{recursive:true});fs.writeFileSync(f,typeof body==='string'||Buffer.isBuffer(body)?body:JSON.stringify(body,null,2)+'\n')}
const read=name=>fs.readFileSync(p.join(out,name),'utf8'),get=name=>JSON.parse(read(name))
const delay=ms=>new Promise(r=>setTimeout(r,ms))
async function run(func){
 const types={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',png:'image/png',svg:'image/svg+xml',woff2:'font/woff2',woff:'font/woff',json:'application/json'}
 const server=http.createServer((req,res)=>{
 const [product,...rest]=decodeURIComponent(new URL(req.url,'http://localhost').pathname).slice(1).split('/')
 const f=p.resolve(root,product,rest.join('/')||'index.html')
 if(![...ids,'original'].includes(product)||!f.startsWith(p.join(root,product)+'/'))return res.writeHead(404).end()
 fs.readFile(f,(err,data)=>{if(err)res.writeHead(404).end();else res.writeHead(200,{'Content-Type':types[p.extname(f).slice(1)]||'application/octet-stream'}).end(data)})
 })
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const browser=await chromium.launch({headless:true})
 const url=id=>'http://127.0.0.1:'+server.address().port+'/'+id+'/index.html'
 async function open(id,w=1440,h=900){
 const ctx=await browser.newContext({viewport:{width:w,height:h},isMobile:w<600,hasTouch:w<600,acceptDownloads:true})
 await ctx.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:')?r.continue():r.abort())
 const page=await ctx.newPage(),issues=[],dialogs=[]
 page.setDefaultTimeout(2300)
 page.on('pageerror',e=>issues.push(e.message))
 page.on('dialog',async d=>{dialogs.push([d.type(),d.message()]);await d.accept()})
 await page.goto(url(id),{waitUntil:'load',timeout:14000});await delay(230)
 const shot=async name=>{await delay(150);const rel=name+'.png';fs.mkdirSync(p.dirname(p.join(out,rel)),{recursive:true});await page.screenshot({path:p.join(out,rel),animations:'disabled',caret:'hide'});return rel}
 return {page,ctx,issues,dialogs,shot,body:()=>page.locator('body').ariaSnapshot()}
 }
 try{await func({open,url,browser})}finally{await browser.close();server.close()}
}
const button=(page,name)=>page.getByRole('button',{name}).first()
async function press(loc){
 const page=loc.page()
 if(page.viewportSize().width<600)await loc.tap()
 else{await loc.focus();await page.keyboard.press('Enter')}
 await delay(150)
}
const focus=page=>page.evaluate(()=>{let e=document.activeElement;return [e.tagName,e.getAttribute('aria-label'),e.innerText?.slice(0,100),e.title,e.value?.slice(0,45)]})
module.exports={run,write,read,get,root,out,ids,viewports,fs,p,handout,text,delay,press,button,focus}
