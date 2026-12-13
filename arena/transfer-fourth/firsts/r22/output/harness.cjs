const http=require('http'),fs=require('fs'),{chromium}=require('playwright');
module.exports=async function(work) {
  const server=http.createServer((req,res)=>{
    let name=req.url.split('?')[0].replace(/^\/bench\/test\//,'')||'index.html';
    if(!/^[A-Za-z./]+$/.test(name)||name.includes('..')||!fs.existsSync('site/'+name))return res.writeHead(404).end();
    const mime={html:'text/html',js:'text/javascript',css:'text/css',csv:'text/csv',svg:'image/svg+xml'};
    res.writeHead(200,{'Content-Type':mime[name.split('.').pop()]+'; charset=utf-8'});res.end(fs.readFileSync('site/'+name));
  });
  await new Promise(yes=>server.listen(0,'127.0.0.1',yes));
  const url='http://127.0.0.1:'+server.address().port+'/bench/test/';
  let browser;
  try{
    browser=await chromium.launch({headless:true});
    const setup=async(width=1366,height=768,touch=false)=>{
      const context=await browser.newContext({viewport:{width,height},isMobile:touch,hasTouch:touch,locale:'zh-TW'});
      const page=await context.newPage();
      page.setDefaultTimeout(2200);
      page.on('pageerror',e=>{console.log('Page Error',e.message);process.exitCode=1});
      await page.route('**/*',route=>{if(route.request().url().startsWith(url))route.continue();else {console.error('blocked',route.request().url());route.abort()}});
      await page.goto(url);return page;
    };
    await work(setup);
  }finally{if(browser)await browser.close();server.closeAllConnections();server.close()}
};
