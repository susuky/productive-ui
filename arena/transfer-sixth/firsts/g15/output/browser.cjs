const {chromium}=require('playwright'), http=require('node:http'),fs=require('node:fs'),path=require('node:path')
const example=fs.readFileSync('input/dependencies.dot','utf8');
module.exports=async run=>{
 const server=http.createServer((req,res)=>{
 const name=new URL(req.url,'http://localhost').pathname.replace(/^\/flow\//,'site/');
 if(!name.startsWith('site/'))return res.writeHead(404).end();
 let file=name.endsWith('/')?name+'index.html':name;
 if(!fs.existsSync(file))return res.writeHead(404).end();
 res.setHeader('content-type',({'html':'text/html;charset=utf-8','css':'text/css','js':'application/javascript','svg':'image/svg+xml'})[file.split('.').pop()]||'text/plain');
 fs.createReadStream(file).pipe(res)
 });
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
 const url='http://127.0.0.1:'+server.address().port+'/flow/';
 let browser;
 try{
 browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless:true,args:['--no-sandbox','--disable-gpu']})
 const open=async(width=1440,height=900,link=url)=>{
 const c=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,isMobile:width<600,hasTouch:width<600,locale:'en-US',acceptDownloads:true})
 await c.route('**/*',route=>route.request().url().startsWith(new URL(url).origin+'/')?route.continue():route.abort())
 const p=await c.newPage();p.setDefaultTimeout(3800);p.on('pageerror',err=>console.log('PAGEERROR',String(err)));
 await p.goto(link);await p.waitForSelector('g.node');await p.waitForTimeout(200);
 console.log('viewport',await p.evaluate(()=>[innerWidth,innerHeight]));return p
 }
 await run({browser,open,url,example,fs})
 }finally{if(browser)await browser.close();server.closeAllConnections();server.close()}
}
