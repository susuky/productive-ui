const {chromium}=require('playwright'), fs=require('node:fs'), http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict');
const sample=JSON.parse(fs.readFileSync('input/session.json'));
const devices = [[1440,900],[390,640],[320,480]]
const base='/test/field/';
async function run(job,starter=false) {
 const root = starter?'input/product':'site';
 const server=http.createServer((req,res)=>{
  let url=req.url.split('?')[0]; if(!url.startsWith(base)||url.includes('..')){res.writeHead(404).end();return}
  let file=path.join(root,url.slice(base.length)||'index.html');
  if(!fs.existsSync(file)){res.writeHead(404).end();return}
  let types={'.svg':'image/svg+xml','.html':'text/html','.js':'text/javascript','.css':'text/css','.wav':'audio/wav','.json':'application/json'};
  let data=fs.readFileSync(file), offset=Number(req.headers.range?.match(/bytes=(\d+)-/)?.[1]||0);
  res.setHeader('Content-type',(types[path.extname(file)]||'application/octet-stream'));
  res.setHeader('Accept-Ranges','bytes');
  if(req.headers.range){res.statusCode=206;res.setHeader('Content-Range','bytes '+offset+'-'+(data.length-1)+'/'+data.length)}
  res.setHeader('Content-Length',data.length-offset); res.end(data.subarray(offset));
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const origin='http://127.0.0.1:'+server.address().port;
 let browser;
 try{
  browser=await chromium.launch({headless:true,args:['--disable-gpu']});
  const open=async([width,height]=devices[0],before)=>{
   let phone=width<600, context=await browser.newContext({viewport:{width,height},isMobile:phone,hasTouch:phone,locale:'en-US',deviceScaleFactor:1});
   const page=await context.newPage();page.setDefaultTimeout(3500);page.on('pageerror',e=>console.error('PAGE ERROR',e));
   await page.route('**/*',route=>route.request().url().startsWith(origin+'/')?route.continue():route.abort());
   if(before)await before(page);
   await page.goto(origin+base);await page.waitForSelector('article[data-id="R01"]');
   console.log(await page.evaluate(()=>({width:innerWidth,height:innerHeight,scale:devicePixelRatio,touch:navigator.maxTouchPoints,docWidth:document.documentElement.scrollWidth})));
   return page;
  };
  await job({open,devices,assert,sample,origin,base,fs});
 }finally{await browser?.close();server.close()}
}
module.exports=run
