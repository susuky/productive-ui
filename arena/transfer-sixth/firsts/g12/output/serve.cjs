const { chromium }=require('playwright'),fs=require('fs'),http=require('http'),path=require('path');
module.exports=async function run(check,root="site"){
  const base=path.resolve(root);
  const server=http.createServer((req,res)=>{
    const name=decodeURIComponent(new URL(req.url,'http://localhost').pathname.slice('/product/'.length))||'index.html';
    const file=path.join(base,name);
    if(!file.startsWith(base+"/")||!fs.existsSync(file)){res.writeHead(404);res.end();return}
    res.writeHead(200,{'Content-Type':({js:'text/javascript',css:'text/css',html:'text/html',svg:'image/svg+xml',dot:'text/plain'})[name.split('.').pop()] + ';charset=utf-8'});fs.createReadStream(file).pipe(res)
  })
  await new Promise(r=>server.listen(0,'127.0.0.1',r))
  const origin='http://127.0.0.1:'+server.address().port
  let browser
  try{
    browser=await chromium.launch({args:['--disable-gpu']})
    const make=async (width=1440,height=900,opts={})=>{
      const context=await browser.newContext({viewport:{width,height},isMobile:width<600,hasTouch:width<600,locale:"en-US",deviceScaleFactor:1,...opts})
      await context.route('**/*',r=>r.request().url().startsWith(origin+"/")?r.continue():r.abort())
      const page=await context.newPage()
      page.setDefaultTimeout(4500)
      page.on('pageerror',err=>console.log("PAGE ERROR",err))
      return page
    };
    await check(make,origin+'/product/',browser)
  } finally {if(browser)await browser.close();server.close();}
}
