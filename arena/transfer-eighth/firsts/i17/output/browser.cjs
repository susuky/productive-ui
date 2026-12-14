const { chromium } = require('playwright');
const {createServer} = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const {once} = require('node:events');
const sizes=[[1440,900],[390,640],[320,480]];
module.exports = async function run(checks, root='site') {
 const server = createServer((request,response)=>{
   const f=path.basename(new URL(request.url,'http://127.0.0.1').pathname);
   const file=path.join(root,f);
   if(!['index.html','style.css','sample.js','app.js'].includes(f)) return response.writeHead(404).end();
   response.setHeader('content-type',({'.html':'text/html','.js':'text/javascript','.css':'text/css'})[path.extname(f)]+';charset=utf-8');
   response.end(fs.readFileSync(file));
 });
 server.listen(0,'127.0.0.1'); await once(server,'listening');
 const origin='http://127.0.0.1:'+server.address().port;
 const url=origin+'/lending/spring/index.html';
 let browser;
 try{
   browser=await chromium.launch({args:['--disable-gpu']});
   async function open(i) {
     const [width,height]=sizes[i];
     const context=await browser.newContext({viewport:{width,height},isMobile:i>0,hasTouch:i>0,locale:'en-US',deviceScaleFactor:1,acceptDownloads:true});
     await context.route('**/*',route=>new URL(route.request().url()).origin===origin?route.continue():route.abort());
     const p=await context.newPage();
     p.setDefaultTimeout(4000);
     p.on('pageerror',error=>{console.error('Page error',error);process.exitCode=1});
     await p.goto(url);
     console.log('CSS viewport',await p.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth,navigator.language,devicePixelRatio,navigator.maxTouchPoints]));
     return p;
   }
   await checks({open,setRoot(v){root=v},url});
 }finally{
   await browser?.close();
   server.close();
 }
};
