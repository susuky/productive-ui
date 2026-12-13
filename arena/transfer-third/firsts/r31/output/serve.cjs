const fs=require('node:fs'), path=require('node:path'), http=require('node:http'), {chromium}=require('playwright')
const base=path.resolve('.');
const mime={'.json':'application/json','.html':'text/html','.js':'application/javascript','.svg':'image/svg+xml','.css':'text/css'}
module.exports=async function run(fn){
 const server=http.createServer((rq,res)=>{
  let req=decodeURI(new URL(rq.url,'http://localhost').pathname)
  if(req.endsWith('/')) req+='index.html'
  let f=path.resolve(base, '.'+req)
  if(!f.startsWith(base+'/') || !fs.existsSync(f) || !fs.statSync(f).isFile()){res.writeHead(404);res.end();return}
  res.setHeader('Content-Type',(mime[path.extname(f)]||'application/octet-stream')+'; charset=utf-8')
  fs.createReadStream(f).pipe(res)
 })
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 let browser
 try{
  browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless:true,args:['--disable-gpu','--no-sandbox']})
  await fn(browser,'http://127.0.0.1:'+server.address().port)
 } catch(err){console.error(err); process.exitCode=1}
 finally{await browser?.close();server.close();server.closeAllConnections()}
}
