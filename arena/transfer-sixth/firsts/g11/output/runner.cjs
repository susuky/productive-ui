const {chromium}=require('playwright');
const http=require('node:http');
const fs=require('node:fs');
const types={js:'application/javascript',css:'text/css',html:'text/html',json:'application/json'};
const server=http.createServer((req,res)=>{
  const file = req.url.split('?')[0].split('/').pop() || 'index.html';
  const ext=file.split('.').pop();
  if (!types[ext] || !fs.existsSync('site/'+file)){res.writeHead(404).end();return}
  res.setHeader('Content-Type',types[ext]+';charset=utf-8');res.end(fs.readFileSync('site/'+file));
});
async function run(callback) {
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  let browser;
  try {
    browser=await chromium.launch({headless:true,args:['--disable-gpu']});
    let origin='http://127.0.0.1:'+server.address().port;
    let url = origin+'/team/sheets/paperform/';
    for(const [width,height] of [[1440,900],[390,640],[320,480]]){
      const errors=[];
      const phone=width<500;
      async function open(){
        const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,isMobile:phone,hasTouch:phone,locale:'en-US'});
        const page=await context.newPage();
        page.on('pageerror',e=>errors.push(e.message));
        page.on('console',e=>{if(e.type()==='error')errors.push(e.text())});
        page.setDefaultTimeout(2200);
        await page.route('**/*',route=>{
          if(new URL(route.request().url()).origin===origin) return route.continue();
          errors.push(route.request().url());return route.abort();
        });
        await page.goto(url);await page.waitForSelector('#paper [data-id]');
        return page;
      }
      const p=await open();
      const press=(selector,page=p)=>phone?page.locator(selector).tap():page.locator(selector).click();
      try {await callback({width,height,phone,p,press,open,url,errors})}
      catch(err){console.error(width,err.message,err.stack);process.exitCode=1}
      if(errors.length) console.error('browser errors',errors);
      await p.context().close();
    }
  } finally {if(browser) await browser.close();server.close();}
}
module.exports=run;
