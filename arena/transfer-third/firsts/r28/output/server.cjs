const http = require('node:http');
const fs = require('node:fs');
const {chromium} = require('playwright');
const prefix='/local/recipes/meal/';
module.exports = async function run(fn){
  const srv=http.createServer((req,res)=>{
    const u=req.url.split('?')[0];
    if(!u.startsWith(prefix))return res.writeHead(404).end();
    const f=u.slice(prefix.length)||'index.html';
    if(!/^[\w.-]+\.(js|css|html)$/.test(f)||!fs.existsSync('site/'+f))return res.writeHead(404).end();
    res.writeHead(200,{'Content-Type':({'js':'text/javascript','css':'text/css','html':'text/html'}[f.split('.').at(-1)])+'; charset=UTF-8'});
    res.end(fs.readFileSync('site/'+f));
  });
  await new Promise(resolve=>srv.listen(0,'127.0.0.1',resolve));
  let browser;
  try{
    browser=await chromium.launch({headless:true,args:['--disable-gpu','--no-sandbox']});
    const url='http://127.0.0.1:'+srv.address().port+prefix;
    const make=async (width,height,phone=false)=>{
      const ctx=await browser.newContext({viewport:{width,height},isMobile:phone,hasTouch:phone,acceptDownloads:true,locale:'zh-TW'});
      const p=await ctx.newPage();
      p.setDefaultTimeout(4500);
      p.on('pageerror',err=>console.error('Page error',err));
      p.on('console',msg=>{if(['error','warning'].includes(msg.type()))console.error(msg.text())});
      p.on('requestfailed',r=>console.error('Request failed',r.url()));
      await p.goto(url);
      return p;
    };
    await fn(make,url);
  }finally{
    if(browser)await browser.close();
    srv.close();
    console.log('Browser and temporary server stopped');
  }
};

