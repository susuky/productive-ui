const fs=require('fs'), http=require('http'), path=require('path'), {chromium}=require('playwright');
const prefix='/apps/GraphvizOnline/';
const root=path.resolve('site');
const types={'.html':'text/html','.css':'text/css','.js':'text/javascript','.dot':'text/plain'};
const server=http.createServer((req,res)=>{
  const pathname=new URL(req.url,'http://localhost/').pathname;
  const file=path.resolve(root,pathname.slice(prefix.length)||'index.html');
  if(!pathname.startsWith(prefix) || !file.startsWith(root+'/') || !fs.existsSync(file)){
    console.log('Missing',pathname);res.writeHead(404).end();return;
  }
  res.writeHead(200,{'Content-Type':(types[path.extname(file)]||'application/octet-stream')+';charset=utf-8'});
  fs.createReadStream(file).pipe(res);
});
module.exports=async function run(fn){
  let browser;
  try{
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
    const origin='http://127.0.0.1:'+server.address().port, url=origin+prefix;
    browser=await chromium.launch({headless:true,args:['--disable-gpu']});
    const make=async(width=1440,height=900,entry=url)=>{
      const phone=width<780;
      const ctx=await browser.newContext({locale:'en-US',deviceScaleFactor:1,viewport:{width,height},isMobile:phone,hasTouch:phone,acceptDownloads:true});
      await ctx.route('**/*',route=>{
        if(route.request().url().startsWith(origin+'/')) return route.continue();
        console.log('blocked',route.request().url());
        return route.abort();
      });
      const p=await ctx.newPage();
      p.on('console',msg=>{if(['warning','error'].includes(msg.type())) console.log(width,msg.type(),msg.text().slice(0,420))});
      p.on('pageerror',e=>console.log(width,'PAGE ERROR',e.stack));
      p.setDefaultTimeout(3200);
      await p.goto(entry);
      const hit=selector=>phone?p.tap(selector):p.click(selector);
      const shot=async name=>{await p.waitForTimeout(150);await p.screenshot({path:'output/'+name+'-'+width+'.png'})};
      return {p,ctx,hit,shot,phone,width};
    };
    await fn(make,url);
  }catch(e){console.log('FAILED',e.stack);process.exitCode=1}
  finally{if(browser)await browser.close();server.closeAllConnections();server.close()}
}
