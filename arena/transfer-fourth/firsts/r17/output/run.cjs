const {chromium}=require('playwright'), fs=require('fs'), http=require('http');
const server=http.createServer((req,res)=>{
  const path=req.url.slice('/sub/path/'.length)||'index.html';
  if(!req.url.startsWith('/sub/path/')||path.includes('..')||!fs.existsSync('site/'+path)){res.writeHead(404);return res.end();}
  const ext=path.split('.').pop();
  res.setHeader('Content-Type',({html:'text/html',js:'text/javascript',css:'text/css',svg:'image/svg+xml',json:'application/json',png:'image/png'})[ext]);
  fs.createReadStream('site/'+path).pipe(res);
});
module.exports=async function run(fn){
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  let browser;
  try{
    browser=await chromium.launch({headless:true,args:['--disable-gpu']});
    const url='http://127.0.0.1:'+server.address().port+'/sub/path/';
    const errors=[];
    async function start(width=1440,height=900,mobile=false){
      const p=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile});
      p.setDefaultTimeout(4000);
      p.on('pageerror',e=>{errors.push(String(e));console.log(e)});
      p.on('console',e=>{if(e.type()==='error')console.log(e.text())});
      p.on('request',request=>{if(!request.url().startsWith(url)&&/^https?:/.test(request.url()))errors.push('External: '+request.url())});
      await p.goto(url);
      await p.waitForSelector('.point-pin');
      return p;
    }
    await fn(start,url,browser);
    require('node:assert/strict').deepEqual(errors,[]);
  }catch(e){console.error(e);process.exitCode=1}
  finally{if(browser)await browser.close();server.close();}
};
