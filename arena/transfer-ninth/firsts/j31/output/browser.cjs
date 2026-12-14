const {chromium}=require('playwright'), fs=require('node:fs'), path=require('node:path'),http=require('node:http');
const check=async(fn)=>{
 const server=http.createServer((req,res)=>{
  let file=decodeURI(new URL(req.url,'http://localhost').pathname);
  if(file.endsWith('/'))file+='index.html';
  const full=path.resolve('site',file.replace(/^\/loom\//,''));
  if(!full.startsWith(path.resolve('site')+'/')||!fs.existsSync(full))return res.writeHead(404).end();
  res.writeHead(200,{'Content-Type':({'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.json':'application/json','.csv':'text/csv'})[path.extname(file)]||'application/octet-stream'}).end(fs.readFileSync(full))
 });
 let browser;
 try{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const base='http://127.0.0.1:'+server.address().port+'/loom/';
 browser=await chromium.launch({headless:true,args:['--disable-gpu'],executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'});
 console.log(browser.version());
 for(const [width,height] of [[1440,900],[390,640],[320,480]]){
 const touch=width<500;
 const context=await browser.newContext({viewport:{width,height},isMobile:touch,hasTouch:touch,deviceScaleFactor:1,locale:'en-US',serviceWorkers:'block'});
 const page=await context.newPage();page.setDefaultTimeout(3200);
 await page.route('**/*',route=>route.request().url().startsWith(base)?route.continue():route.abort());
 page.on('pageerror',e=>console.log('Page error',e.message));
 page.on('console',m=>{if(m.type()==='error')console.log('Console error',m.text())});
 const shot=async label=>page.screenshot({path:'output/'+label+'-'+width+'.png'});
 try{
 await page.goto(base);
 console.log('Actual viewport, document, screen',await page.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth,document.documentElement.scrollHeight,screen.width,screen.height]));
 await fn({page,shot,context,touch,width,height,base});
 console.log('Passed',width);
 }catch(e){console.error('Failed',width,e); process.exitCode=1; await shot('failure-'+Date.now())}
 await context.close();
 }
 }finally{await browser?.close();server.closeAllConnections();server.close();}
};
module.exports=check;
