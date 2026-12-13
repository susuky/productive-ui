const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
module.exports=async function(task){
  const server=http.createServer((req,res)=>{
    const file=path.basename(req.url)||'index.html';
    const types={html:'text/html',js:'text/javascript',css:'text/css',json:'application/json',csv:'text/csv'};
    fs.readFile('site/'+(file==='riverside'?'index.html':file),(error,bytes)=>{
      res.writeHead(error?404:200,{'content-type':(types[file.split('.').at(-1)]||'text/html')+'; charset=utf-8'});res.end(error?'Missing':bytes);
    });
  });
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--no-sandbox','--disable-gpu']});
  const url='http://127.0.0.1:'+server.address().port+'/case/riverside/';
  try{
    await task(async(width,extra={})=>{
      const phone=width<500;
      const context=await browser.newContext({viewport:{width,height:width===1440?900:width===390?640:480},locale:'en-US',isMobile:phone,hasTouch:phone,deviceScaleFactor:1,acceptDownloads:true,...extra});
      const errors=[];
      await context.route('**/*',route=>{
        if(route.request().url().startsWith(url))route.continue();
        else{errors.push('external '+route.request().url());route.abort()}
      });
      const page=await context.newPage();
      page.setDefaultTimeout(3500);
      page.on('pageerror',e=>{errors.push(e.message);console.error(e)});
      await page.goto(url);
      return {page,context,url,errors,press:l=>phone?l.tap():l.click()};
    });
  }finally{
    await browser.close();server.close();
  }
}
