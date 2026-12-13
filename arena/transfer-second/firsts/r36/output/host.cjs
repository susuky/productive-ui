const fs=require('fs'),http=require('http'),path=require('path');
const {chromium}=require('playwright');
module.exports=async check=>{
  const routes=fs.readdirSync('site'),prefix='/club/nested/';
  const server=http.createServer((req,res)=>{
    const file=req.url.slice(prefix.length)||'index.html';
    if(!req.url.startsWith(prefix)||!routes.includes(file))return res.writeHead(404).end();
    res.setHeader('Content-Type',({'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.csv':'text/csv'})[path.extname(file)]||'application/octet-stream');
    res.end(fs.readFileSync('site/'+file));
  });
  const errors=[];
  await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
  const url='http://127.0.0.1:'+server.address().port+prefix;
  let browser;
  try {
    browser=await chromium.launch({args:['--disable-gpu']});
    const open=async(width=1440,height=900,mobile=false)=>{
      const p=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile});
      p.setDefaultTimeout(2600);
      p.on('pageerror',e=>errors.push(e.message));
      p.on('request',r=>{if(!r.url().startsWith(url)&&!r.url().startsWith('blob:'))errors.push(r.url())});
      await p.goto(url);
      return p;
    };
    await check(open,url);
    if(errors.length)throw new Error(JSON.stringify(errors));
    console.log('No page errors or external requests');
  } finally {
    if(browser)await browser.close();
    await new Promise(ok=>server.close(ok));
    console.log('Browser and server closed',new Date().toISOString());
  }
};
