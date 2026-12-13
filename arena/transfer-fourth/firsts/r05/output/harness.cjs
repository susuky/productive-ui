const fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const {chromium}=require('playwright');
const files={'.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.html':'text/html','.png':'image/png'};
const prefix='/offline/demo/';
const server=http.createServer((req,res)=>{
  const pathname=new URL(req.url,'http://localhost').pathname;
  const filename=path.resolve('site',pathname.slice(prefix.length)||'index.html');
  if(!pathname.startsWith(prefix)||!filename.startsWith(path.resolve('site')+'/')||!fs.existsSync(filename)) {res.writeHead(404);res.end();return;}
  res.setHeader('Content-Type',(files[path.extname(filename)]||'text/plain')+';charset=utf-8');
  fs.createReadStream(filename).pipe(res);
});
module.exports=async function run(test){
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  let browser;
  try{
    browser=await chromium.launch({headless:true,args:['--disable-gpu']});
    const url='http://127.0.0.1:'+server.address().port+prefix;
    const errors=[];
    async function page(width=1366,height=768,mobile=false){
      const p=await browser.newPage({viewport:{width,height},acceptDownloads:true,isMobile:mobile,hasTouch:mobile,locale:'zh-TW'});
      p.setDefaultTimeout(3200);
      p.on('pageerror',e=>{console.error(e);errors.push(e.message)});
      p.on('request',req=>{if(!req.url().startsWith(url)&&!req.url().startsWith('blob:'))errors.push('external '+req.url())});
      await p.goto(url);
      return p;
    }
    await test(page);
    require('assert').deepEqual(errors,[]);
    console.log('PASS no JS errors or external requests');
  }catch(error){console.error(error);process.exitCode=1}
  finally{if(browser)await browser.close();server.closeAllConnections();server.close()}
};
