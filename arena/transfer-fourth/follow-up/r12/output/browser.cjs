const {chromium}=require('playwright'),fs=require('fs'),http=require('http');
module.exports=async (callback)=>{
 const server=http.createServer((req,res)=>{
 const rel=req.url.split('?')[0].replace(/^\/test\//,'').replace(/\/$/,'/index.html');
 if(!/^(site|input\/app|output)\/[\w\/.\-]+$/.test(rel)||rel.includes('..')||!fs.existsSync(rel)){res.writeHead(404);res.end();return}
 res.setHeader('Content-Type',({js:'text/javascript',css:'text/css',svg:'image/svg+xml',html:'text/html; charset=utf-8',png:'image/png'})[rel.split('.').pop()]||'text/plain');
 res.end(fs.readFileSync(rel));
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 let browser;
 try{
 browser=await chromium.launch({headless:true});
 const url='http://127.0.0.1:'+server.address().port+'/test/';
 await callback(async(width=1280,height=780,path='site/',touch=false)=>{
 let c=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,acceptDownloads:true,locale:'zh-TW'});
 await c.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort());
 const p=await c.newPage();p.setDefaultTimeout(3000);p.on('pageerror',e=>console.error(e.message));await p.goto(url+path);return p;
 });
 }finally{if(browser)await browser.close();server.closeAllConnections();server.close()}
};
