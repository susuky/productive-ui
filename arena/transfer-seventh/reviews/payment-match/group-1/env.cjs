const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const {chromium} = require('playwright');
const root = path.resolve(process.argv[2]||path.join(__dirname,'../..'));
const aliases = ['W18','W02','W26','W27'];
const viewports=[[1440,900],[390,640],[320,480]];
function write(p,o){fs.writeFileSync(p,JSON.stringify(o,null,2)+'\n')}
function settings([width,height]){
 return {viewport:{width,height},isMobile:width<500,hasTouch:width<500,locale:'en-US',deviceScaleFactor:1,serviceWorkers:'block',acceptDownloads:true}
}
async function start(run){
 const errors=[], blocked=[], server=http.createServer((req,res)=>{
  const parts=new URL(req.url,'http://127.0.0.1').pathname.split('/').slice(1);
  if(parts.length!==2||!aliases.includes(parts[0])||!parts[1].match(/^[\w.-]+\.(json|ttf|svg|css|js|html)$/)){res.writeHead(404).end();return}
  const file=path.join(root,...parts);
  if(!fs.existsSync(file)){res.writeHead(404).end();return}
  res.setHeader('Content-Type',({'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.ttf':'font/ttf','.svg':'image/svg+xml','.json':'application/json; charset=utf-8'})[path.extname(file)]);
  res.end(fs.readFileSync(file));
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const origin='http://127.0.0.1:'+server.address().port;
 let browser;
 try{
  browser=await chromium.launch({headless:true,args:['--disable-gpu']});
  async function open(alias,size,who){
   const opts=settings(size), context=await browser.newContext(opts);
   await context.route('**/*',async route=>{
    const url=route.request().url();if(url.startsWith(origin+'/')||url.startsWith('blob:')||url.startsWith('data:'))return route.continue();
    blocked.push({alias,size,who,url});await route.abort()
   });
   const page=await context.newPage();page.setDefaultTimeout(2600);
   page.on('pageerror',e=>errors.push({alias,size,who,error:e.message}));
   page.on('console',s=>{if(s.type()==='error')errors.push({alias,size,who,error:s.text()})});
   page.on('dialog',async d=>{if(d.type()==='alert')await d.accept();else await d.dismiss()});
   await page.goto(origin+'/'+alias+'/index.html');
   await page.waitForFunction(()=>document.body.innerText.length>60);
   await page.evaluate(()=>document.fonts.ready);
   const observed=await page.evaluate(()=>({width:innerWidth,height:innerHeight,scale:visualViewport.scale,dpr:devicePixelRatio,lang:navigator.language,touch:navigator.maxTouchPoints,meta:document.querySelector('meta[name=viewport]')?.content}));
   return {context,page,opts,observed}
  }
  await run({origin,open,errors,blocked,version:browser.version()})
 }finally{if(browser)await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r))}
}
module.exports={root,aliases,viewports,write,start};
