const fs=require('node:fs'), path=require('node:path'), http=require('node:http'),{chromium}=require('playwright')
const base=path.resolve(process.argv[2]||path.join(__dirname,'../..')), out=path.resolve(process.argv[3]||__dirname)
const aliases=['W30','W32','W14','W25'], sizes=[[1440,900],[390,640],[320,480]], delay=ms=>new Promise(resolve=>setTimeout(resolve,ms))
const write=(file,data)=>{fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,typeof data==='string'?data:JSON.stringify(data,null,2)+'\n')}
const read=file=>JSON.parse(fs.readFileSync(file,'utf8'))
async function run(main){
 const server=http.createServer((req,res)=>{
   let f=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname).slice(1)
   if(f==='favicon.ico'){res.writeHead(204);res.end();return}
   const file=path.resolve(base,f)
   if(![...aliases,'original'].some(prefix=>file.startsWith(path.join(base,prefix)+'/'))||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end('Not found');return}
   const ext=path.extname(file),size=fs.statSync(file).size, headers={'Content-Type':({'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css','.json':'application/json','.wav':'audio/wav','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2'})[ext]||'application/octet-stream','Accept-Ranges':'bytes'}
   let range=req.headers.range?.match(/^bytes=(\d+)-(\d*)/),start=range?Number(range[1]):0,end=range&&range[2]?Math.min(Number(range[2]),size-1):size-1
   if(range)headers['Content-Range']='bytes '+start+'-'+end+'/'+size
   res.writeHead(range?206:200,{...headers,'Content-Length':end-start+1})
   fs.createReadStream(file,{start,end}).pipe(res)
 })
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const origin='http://127.0.0.1:'+server.address().port
 let browser
 try {
  browser=await chromium.launch({headless:true})
  const fresh=async (a,size,errors=[],log=[],prior)=>{
   let [width,height]=size, phone=width<1000
   const configured={viewport:{width,height},locale:'en-US',deviceScaleFactor:1,isMobile:phone,hasTouch:phone,serviceWorkers:'block',acceptDownloads:true}
   const c=prior||await browser.newContext(configured)
   if(!prior)await c.route('**/*',r=>{const u=r.request().url(); if(new URL(u).origin===origin)return r.continue();errors.push('blocked '+u);return r.abort()})
   let p=await c.newPage();p.setDefaultTimeout(3200)
   p.on('pageerror',e=>errors.push(e.message))
   p.on('console',e=>{if(e.type()==='error')errors.push(e.text())})
   p.on('dialog',async d=>{log.push({dialog:d.message()});await d.accept()})
   let enter=async target=>{await p.goto(origin+'/'+target+'/index.html',{waitUntil:'load'});await delay(300);log.push({target,configured,chromium:browser.version(),actual:await p.evaluate(()=>({innerWidth,innerHeight,scale:visualViewport.scale,dpr:devicePixelRatio,scrollX,scrollY}))})}
   await enter(a)
   return {c,p,log,errors,phone,size,enter}
  }
  await main({fresh,browser,origin})
 }finally{if(browser)await browser.close();server.closeAllConnections();server.close()}
}
module.exports={run,base,out,fs,path,read,write,aliases,sizes,delay}
