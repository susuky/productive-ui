const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs');
module.exports=async run=>{
 const server=http.createServer((req,res)=>{
  const file=new URL(req.url,"http://localhost").pathname.replace(/^\/nested\/app\//,'');
  const f=file || 'index.html';
  if(file.includes('..')||!fs.existsSync('site/'+f)||fs.statSync('site/'+f).isDirectory()){res.writeHead(404);res.end();return}
  res.setHeader('Content-Type',f.endsWith('.js')?'application/javascript':f.endsWith('.css')?'text/css':'text/html');res.end(fs.readFileSync('site/'+f))
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{browser=await chromium.launch({headless:true,args:['--disable-gpu']});await run(browser,'http://127.0.0.1:'+server.address().port+'/nested/app/')}
 finally{await browser?.close();server.close()}
}
