const fs=require('fs'),http=require('http'),path=require('path'),pw=require('playwright');
module.exports=async run=>{
 const server=http.createServer((req,res)=>{
   const raw=new URL(req.url,'http://localhost').pathname.slice('/test/'.length),f=path.resolve(raw.endsWith('/')?raw+'index.html':raw);
   if(!['input','site','output'].some(dir=>f.startsWith(path.resolve(dir)+'/'))||!fs.existsSync(f)){res.writeHead(404);res.end();return}
   res.setHeader('Content-Type',({js:'text/javascript',html:'text/html',css:'text/css'})[f.split('.').pop()]||'text/plain'); res.end(fs.readFileSync(f));
 }); await new Promise(r=>server.listen(0,'127.0.0.1',r));
 let browser;try {browser=await pw.chromium.launch({headless:true,args:['--disable-gpu']});await run(browser,'http://127.0.0.1:'+server.address().port+'/test/')} finally{if(browser)await browser.close();server.close()}
}
