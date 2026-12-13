const {chromium}=require('playwright');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const executablePath='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';
const sizes=[[1440,900],[390,640],[320,480]];
const base='/design/stickers/';
const site=path.resolve(__dirname,'../site');
async function run(fn) {
 const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://localhost').pathname;
  const name=url.slice(base.length)||'index.html';
  if(!url.startsWith(base)||name.includes('/')||!fs.existsSync(path.join(site,name)))return res.writeHead(404).end();
  res.setHeader('Content-Type',({js:'text/javascript',css:'text/css',json:'application/json',html:'text/html'})[name.split('.').pop()]+'; charset=UTF-8');
  fs.createReadStream(path.join(site,name)).pipe(res);
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const origin='http://127.0.0.1:'+server.address().port;
 let browser;
 try {
  browser=await chromium.launch({executablePath,args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage'],headless:true});
  for (const [width,height] of sizes){
   const mobile=width<700;
   const context=await browser.newContext({viewport:{width,height},hasTouch:mobile,isMobile:mobile,locale:'en-US',deviceScaleFactor:1,acceptDownloads:true});
   const errors=[];
   await context.route('**/*',r=>{if(new URL(r.request().url()).origin===origin)return r.continue();errors.push('foreign request: '+r.request().url());return r.abort()});
   const page=await context.newPage();
   page.setDefaultTimeout(3500);
   page.on('pageerror',e=>errors.push(String(e)));
   page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
   const shot=async name=>page.screenshot({path:path.join(__dirname,name+'-'+width+'.png')});
   const click=async loc=>(typeof loc==='string'?page.locator(loc):loc)[mobile?'tap':'click']();
   await page.goto(origin+base);
   await page.waitForSelector('#paper [data-id]');
   const metrics=await page.evaluate(()=>({width:innerWidth,height:innerHeight,dpr:devicePixelRatio,lang:navigator.language,touch:navigator.maxTouchPoints,scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight}));
   console.log(JSON.stringify(metrics));
   try {await fn({width,height,mobile,page,context,click,shot,metrics,errors,origin,base});}
   catch(err){console.error(err);process.exitCode=1;await shot('error-'+Date.now())}
   if(errors.length)console.log({errors});
   await context.close();
  }
 }finally{await browser?.close();server.close()}
}
module.exports={run,base};
