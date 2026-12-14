const fs=require('fs'),http=require('http'),path=require('path');
const {chromium}=require('playwright');
module.exports=async function run(code){
  const srv=http.createServer((req,res)=>{
    const name=req.url.split('?')[0].replace(/^\/local\/studio\//,'')||'index.html';
    if(!/^[\w.-]+$/.test(name)||!fs.existsSync('./site/'+name)){res.writeHead(404);return res.end()}
    res.setHeader('Content-Type',{'html':'text/html','svg':'image/svg+xml','js':'application/javascript','css':'text/css','json':'application/json'}[name.split('.').at(-1)]||'text/plain');
    res.end(fs.readFileSync('./site/'+name));
  });
  await new Promise(r=>srv.listen(0,'127.0.0.1',r));
  const browser=await chromium.launch({args:['--disable-gpu']});
  let sessions=[];
  const url='http://127.0.0.1:'+srv.address().port+'/local/studio/';
  try{
    await code(async(width,height)=>{
      const context=await browser.newContext({viewport:{width,height},locale:'en-US',isMobile:width<=390,hasTouch:width<=390,deviceScaleFactor:1,acceptDownloads:true});
      await context.route('**/*',route=>route.request().url().startsWith(url)?route.continue():route.abort());
      const p=await context.newPage();
      p.setDefaultTimeout(3600);
      sessions.push(p);
      p.on('pageerror',err=>{console.error(err);process.exitCode=1});
      await p.goto(url);
      await p.waitForSelector('.row');
      console.log('viewport',await p.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth,document.documentElement.scrollHeight,navigator.language,navigator.maxTouchPoints]));
      return p;
    });
  } catch(e){console.error(e);process.exitCode=1;await sessions.at(-1)?.screenshot({path:'output/failure-'+Date.now()+'.png'})}
  finally{await browser.close();srv.closeAllConnections();srv.close()}
}
