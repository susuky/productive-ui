const fs=require("node:fs"), path=require('node:path'), http=require('node:http'), {chromium}=require("playwright"), {strict:assert}=require("node:assert")
process.chdir(__dirname)
const rev=process.env.TEST_REVISION||'mend-draft-repair-working', product=process.env.TEST_DOCS||path.join(__dirname,'product/docs')
let base, root, browser, server
const sizes=[[390,844],[320,568],[390,640],[320,480],[1440,900]]
const open=(p,url)=>p.goto(base+url,{waitUntil:"load"})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
function options([width,height]=sizes[0],locale='en-US'){return {viewport:{width,height},isMobile:width<600,hasTouch:width<600,deviceScaleFactor:1,locale,acceptDownloads:true}}
function out(file,info){fs.writeFileSync(path.join(root,file),typeof info==='string'?info:JSON.stringify(info,null,2))}
async function shot(p,file,full=false){await p.waitForTimeout(220); await p.screenshot({path:path.join(root,file+'.jpg'),quality:86,fullPage:full,animations:'disabled'})}
async function show(p,file,full=true){let t=await p.locator('body').ariaSnapshot(); out(file+'.txt',t);console.log(file,t.slice(0,5800));await shot(p,file,full)}
async function newpage(size,locale){let p=await browser.newPage(options(size,locale));p.setDefaultTimeout(3400);return p}
async function run(dir,fn,spawn=true){
 root=path.resolve(process.env.OUT||dir);fs.mkdirSync(root,{recursive:true})
 const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.csv':'text/csv','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2','.webmanifest':'application/manifest+json','.webp':'image/webp','.ico':'image/x-icon','.md':'text/markdown','.pdf':'application/pdf'}
 const missing=new Set()
 server=http.createServer((req,res)=>{
 const url=decodeURI(new URL(req.url,'http://localhost').pathname)
 let f=path.resolve(product,'.'+url);if(!f.startsWith(product+'/')){res.writeHead(403).end();return}
 if(fs.statSync(f,{throwIfNoEntry:false})?.isDirectory()){if(!url.endsWith('/')){res.writeHead(301,{Location:url+'/'}).end();return}f+='/index.html'}
 if(!fs.existsSync(f)){missing.add(url);res.writeHead(404).end();return}
 res.setHeader('Content-Type',(mime[path.extname(f)]||'text/plain')+'; charset=utf-8');fs.createReadStream(f).pipe(res)
 })
 await new Promise(r=>server.listen(0,'127.0.0.1',r)); base='http://127.0.0.1:'+server.address().port
 try{if(spawn) browser=await chromium.launch({headless:true});await fn({newpage,browser,root,base})}
 catch(e){console.error(e);process.exitCode=1}
 finally{await browser?.close();server.close();out("server-missing.json",[...missing]);if(missing.size)console.log("Missing resources",[...missing].slice(0,20))}
}
module.exports={fs,path,chromium,assert,rev,run,options,open,show,shot,wait,out,sizes}
