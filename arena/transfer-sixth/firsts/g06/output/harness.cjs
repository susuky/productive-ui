const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
module.exports = async function run(work) {
 const server = http.createServer((req,res)=>{
 const url = new URL(req.url,'http://localhost');
 const name = url.pathname.slice(1).replace(/^test\//,'') || 'index.html';
 const types = {'.html':'text/html','.js':'application/javascript','.css':'text/css','.svg':'image/svg+xml'};
 if(name === 'favicon.ico'){res.writeHead(204);res.end();return;}
 fs.readFile('site/'+name,(e,file)=>{res.writeHead(e?404:200,{'Content-Type':types[path.extname(name)]||'text/plain'});res.end(file)})
 });
 await new Promise(done=>server.listen(0,'127.0.0.1',done));
 const browser = await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome', args:['--no-sandbox','--disable-gpu']});
 const base = 'http://127.0.0.1:'+server.address().port+'/test/';
 async function open(width=1440,height=900,url=base) {
 const mobile=width<600;
 const context = await browser.newContext({viewport:{width,height},deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile,locale:'en-US'});
 await context.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
 const page=await context.newPage();
 page.setDefaultTimeout(3800);
 page.on('pageerror',e=>console.log('pageerror',e.message));
 await page.goto(url);
 console.log(await page.evaluate(()=>[innerWidth,innerHeight]));
 return page
 }
 try {await work({browser,base,open,fs})} catch(e){console.error(e);process.exitCode=1}
 finally{await browser.close();server.close()}
}
