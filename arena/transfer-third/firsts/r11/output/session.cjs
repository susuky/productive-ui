const {createServer}=require('node:http'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
module.exports=async function(work) {
 const server=createServer((req,res)=>{
 const filename=path.resolve(decodeURIComponent(req.url.split('?')[0].replace(/^\/nest\//,'')));
 if(!filename.startsWith(process.cwd()+'/')||!fs.existsSync(filename)||fs.statSync(filename).isDirectory()){res.writeHead(404);return res.end();}
 res.setHeader('Content-type',({'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.svg':'image/svg+xml','.json':'application/json'})[path.extname(filename)]||'application/octet-stream');
 fs.createReadStream(filename).pipe(res);
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const url='http://127.0.0.1:'+server.address().port+'/nest/';
 let browser;
 try{
 browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--disable-gpu']});
 await work(browser,url);
 } catch(error){console.error(error);process.exitCode=1}
 finally{await browser?.close();server.close()}
}
