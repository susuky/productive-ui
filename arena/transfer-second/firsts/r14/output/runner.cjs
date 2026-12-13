const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.dot':'text/plain'};
module.exports=async run=>{
 const server=http.createServer((req,res)=>{
  const name=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/work\/app\//,'');
  const p=path.resolve('site',name || 'index.html');
  if(!p.startsWith(path.resolve('site')+'/')||!fs.existsSync(p)||!fs.statSync(p).isFile()){res.writeHead(404);res.end();return}
  res.setHeader('Content-Type',(types[path.extname(p)]||'text/plain')+'; charset=utf-8');fs.createReadStream(p).pipe(res)
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
 browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--disable-gpu','--no-sandbox']});
 await run(browser,'http://127.0.0.1:'+server.address().port+'/work/app/');
 }finally{if(browser)await browser.close();server.closeAllConnections();server.close();}
}
