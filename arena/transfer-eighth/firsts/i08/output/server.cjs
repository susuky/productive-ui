const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');
const server=http.createServer((req,res)=>{
 const asset=new URL(req.url,'http://localhost').pathname.replace(/^\/loan-desk\//,'')||'index.html';
 if (!/^[\w.-]+$/.test(asset)||!fs.existsSync('site/'+asset)||!fs.statSync('site/'+asset).isFile()){res.writeHead(404);return res.end()}
 res.writeHead(200,{'Content-Type':({'css':'text/css','js':'application/javascript','html':'text/html','svg':'image/svg+xml'}[asset.split('.').pop()]||'application/octet-stream')+'; charset=utf-8'});res.end(fs.readFileSync('site/'+asset))
});
module.exports=async function(main){await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
let browser;
try{browser=await chromium.launch({headless:true,args:['--disable-gpu']});const url='http://127.0.0.1:'+server.address().port+'/loan-desk/';
async function open(width, height,before){const ctx=await browser.newContext({locale:'en-US',viewport:{width,height},deviceScaleFactor:1,hasTouch:width<500,isMobile:width<500,acceptDownloads:true});const p=await ctx.newPage();p.setDefaultTimeout(3500);p.on('pageerror',e=>console.error('pageerror',e.message));p.on('console',e=>{if(e.type()==='error')console.log('console-error',e.text())});await ctx.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort());if(before)await before(p,ctx);await p.goto(url);console.log(width,height,await p.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth,devicePixelRatio,navigator.maxTouchPoints]));return p}
await main(open,url,browser)
}finally{if(browser)await browser.close();server.close()}};

