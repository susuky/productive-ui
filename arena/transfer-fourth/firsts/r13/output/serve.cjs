const http=require('http'),fs=require('fs'),path=require('path'),{chromium}=require('playwright');
async function run(folder,task) {
 const srv=http.createServer((req,res)=>{
   const route=new URL(req.url,'http://localhost').pathname;
   let rel=decodeURIComponent(route.replace(/^\/fair\/hall\//,''));
   if(!rel||rel.endsWith('/'))rel+='index.html';
   if(rel.includes('..')||rel.startsWith('/'))return res.writeHead(404).end();
   let file=path.join(folder,rel);
   if(!fs.existsSync(file))return res.writeHead(404).end();
   res.setHeader('Content-Type',({html:'text/html; charset=utf-8',css:'text/css',js:'text/javascript',svg:'image/svg+xml',png:'image/png',json:'application/json'})[rel.split('.').pop()]||'text/plain');
   fs.createReadStream(file).pipe(res);
 });
 await new Promise(resolve=>srv.listen(0,'127.0.0.1',resolve));let browser;
 try {
 browser=await chromium.launch({headless:true,args:['--disable-gpu']});
 const url='http://127.0.0.1:'+srv.address().port+'/fair/hall/';
 await task(browser,url);
 }finally{if(browser)await browser.close();srv.close();}
}
module.exports=(folder,task)=>run(folder,task).catch(e=>{console.error(e);process.exitCode=1})
