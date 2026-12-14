const http=require('node:http'), fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const sizes=[[1440,900],[390,640],[320,480]];
async function run(fn){
 const server=http.createServer((req,res)=>{
   let [route]=req.url.split('?');if(route.endsWith('/'))route+='index.html';
   const name=route.replace(/^\/local\/library\//,'');
   if(!/^[\w.-]+$/.test(name)||!fs.existsSync('site/'+name))return res.writeHead(404).end('Missing');
   const ext=path.extname(name);
   res.setHeader('Content-Type', ({'.js':'text/javascript','.html':'text/html','.css':'text/css','.svg':'image/svg+xml'})[ext]+'; charset=utf-8');fs.createReadStream('site/'+name).pipe(res);
 });
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok));let browser;
 try{
   browser=await chromium.launch({headless:true,args:['--disable-gpu']});
   const origin='http://127.0.0.1:'+server.address().port;
   const url=origin+'/local/library/';
   const open=async(width,height,setup)=>{
     const context=await browser.newContext({viewport:{width,height},locale:'en-US',deviceScaleFactor:1,isMobile:width!==1440,hasTouch:width!==1440,acceptDownloads:true});
     await context.route('**/*',route=>route.request().url().startsWith(origin+'/')?route.continue():route.abort());
     const p=await context.newPage();p.setDefaultTimeout(2500);
     p.on('pageerror',err=>{console.error('pageerror',err.message);process.exitCode=1;});
     if(setup)await setup(p);
     await p.goto(url);
     console.log('CSS',await p.evaluate(()=>[innerWidth,innerHeight,visualViewport.width,devicePixelRatio,navigator.maxTouchPoints,document.body.scrollWidth]));
     return p;
   };
   const shot=(p,n)=>p.screenshot({path:'output/'+n+'.png',animations:'disabled'});
   await fn({open,shot,sizes,url,browser});
 }catch(e){console.error(e);process.exitCode=1;}finally{if(browser)await browser.close();await new Promise(resolve=>server.close(resolve));}
}
module.exports=run;
