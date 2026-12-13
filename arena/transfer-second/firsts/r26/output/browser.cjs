const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path');
module.exports=async(dir,run)=>{
 const srv=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://127.0.0.1');
 let f=path.join(dir,decodeURIComponent(url.pathname.replace(/^\/notes\//,'')));
 if(!url.pathname.startsWith('/notes/')||!path.resolve(f).startsWith(path.resolve(dir))){res.writeHead(404);return res.end()}
 if(url.pathname.endsWith('/'))f=path.join(f,'index.html');
 fs.readFile(f,(e,d)=>{if(e)res.writeHead(404);else res.setHeader('Content-Type',({'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css'})[path.extname(f)]||'text/plain');res.end(d)})
 });
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));let b;
 try{
 b=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--disable-gpu']})
 const url='http://127.0.0.1:'+srv.address().port+'/notes/';
 await run(b,url)
 }finally{if(b)await b.close();srv.closeAllConnections();srv.close()}
}
