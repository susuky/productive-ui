const {chromium}=require('playwright');
const http=require('node:http'), fs=require('node:fs');
const assert=require('node:assert/strict');
const server=http.createServer((req,res)=>{
  const name=req.url.split('/').pop()||'index.html';
  if(!['index.html','data.js','app.js','styles.css','pool.svg'].includes(name)){res.writeHead(404);res.end();return;}
  res.setHeader('Content-Type',{'html':'text/html','js':'text/javascript','svg':'image/svg+xml','css':'text/css'}[name.split('.').pop()]);
  res.end(fs.readFileSync('site/'+name));
});
(async()=>{
  await new Promise(rs=>server.listen(0,'127.0.0.1',rs));
  const url='http://127.0.0.1:'+server.address().port+'/meet/2027/';
  let browser;
  try{
    browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--disable-gpu','--no-sandbox']});
    const start=async (width=1440,height=960,scale=1)=>{
      const p=await browser.newPage({viewport:{width,height},deviceScaleFactor:scale});
      p.on('pageerror',e=>console.error('page error',e.message));
      p.setDefaultTimeout(2500);
      await p.goto(url);
      await p.locator('.row').first().waitFor();
      return p;
    };
    if(process.argv[2]==='preview'){
      for(const [width,height,scale] of [[1440,900,0.72],[390,844,1],[980,826,0.7]]){
        const p=await start(width,height,scale);
        await p.screenshot({path:'output/preview-'+width+'.jpg',quality:84});
        await p.close();
      }
    }else await require('./test.cjs')({start,assert,fs});
  }finally{if(browser)await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
