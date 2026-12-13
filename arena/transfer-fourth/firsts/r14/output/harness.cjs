const {chromium}=require('playwright'), http=require('node:http'), fs=require('node:fs');
module.exports=async function run(check) {
  const server=http.createServer((req,res)=>{
    const path=req.url.replace(/^\/offline\/lab\//,'')||'index.html';
    if (!/^[a-z./]+$/i.test(path) || path.includes('..') || !fs.existsSync('site/'+path)){res.writeHead(404);res.end();return}
    const ext=path.split('.').at(-1);
    res.setHeader('Content-Type',({html:'text/html',js:'text/javascript',css:'text/css',csv:'text/csv'})[ext]+';charset=utf-8');
    res.end(fs.readFileSync('site/'+path));
  });
  let browser;
  try {
    await new Promise(r=>server.listen(0,'127.0.0.1',r));
    browser=await chromium.launch({headless:true,args:['--disable-gpu']});
    const url='http://127.0.0.1:'+server.address().port+'/offline/lab/';
    const errors=[];
    const fresh=async(width=1440,height=900)=>{
      const page=await browser.newPage({viewport:{width,height},locale:'zh-TW'});
      page.setDefaultTimeout(3500);
      page.on('pageerror',e=>{console.log('PAGE ERROR',e);errors.push(e.message)});
      page.on('console',m=>{if(m.type()==='error'){console.log(m.text());errors.push(m.text())}});
      await page.route('**/*',route=>{
        if(route.request().url().startsWith(url))return route.continue();
        errors.push('External request '+route.request().url());
        return route.abort();
      });
      await page.goto(url);
      return page;
    };
    await check(fresh);
    if(errors.length)throw Error(errors.join('\n'));
  }catch(e){console.error(e);process.exitCode=1}
  finally{if(browser)await browser.close();server.close();}
}
