const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
const server=http.createServer((req,res)=>{
 let pathname=decodeURIComponent(new URL(req.url,'http://127.0.0.1/').pathname);
 const original=pathname.startsWith('/original/');
 const file=path.resolve(root,original?'input/product':'site',(pathname.replace(/^\/(original|app)\//,'')||'index.html'));
 if(!file.startsWith(root+'/')||!fs.statSync(file,{throwIfNoEntry:false})?.isFile()){res.writeHead(404);res.end();return}
 res.setHeader('Content-type',({js:'text/javascript',css:'text/css',html:'text/html',svg:'image/svg+xml',png:'image/png',jpg:'image/jpeg',wasm:'application/wasm'})[path.extname(file).slice(1)]||'application/octet-stream');
 fs.createReadStream(file).pipe(res);
});
module.exports=async function run(test) {
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
 const origin='http://127.0.0.1:'+server.address().port;
 let browser;
 try {
 browser=await chromium.launch({args:['--disable-gpu']});
 async function fresh(width=1440,original=false){
  const height=({1440:900,390:640,320:480})[width],mobile=width!==1440;
  const ctx=await browser.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1,locale:'en-US',acceptDownloads:true});
  await ctx.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
  const page=await ctx.newPage();
  page.setDefaultTimeout(4000);
  page.on('pageerror',e=>console.log('Error',e.message,e.stack?.slice(0,350)));
  page.on('console',msg=>{if(msg.type()==='error')console.log('Console',msg.text().slice(0,300))});
  await page.goto(origin+(original?'/original/':'/app/'));
  await page.waitForTimeout(350);
  console.log('CSS viewport',await page.evaluate(()=>[innerWidth,innerHeight,visualViewport.width,visualViewport.height,devicePixelRatio,navigator.maxTouchPoints]));
  const capture=async name=>page.screenshot({path:path.join(__dirname,name+'-'+width+'.png')});
  const press=loc=>mobile?loc.tap():loc.click();
  return {page,capture,press,ctx};
 }
 await test(fresh);
 }catch(e){console.error(e);process.exitCode=1}finally{await browser?.close();server.close()}
}
