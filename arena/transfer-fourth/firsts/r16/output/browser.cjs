const fs=require('node:fs'), http=require('node:http'), path=require('node:path');
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
async function exercise(run) {
 const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://localhost');
  const name=url.pathname.replace(/^\/folder\/deeper\/app\//,'')||'index.html';
  if(!/^(samples\/)?[\w.-]+$/.test(name)||!fs.existsSync('site/'+name)){
    res.writeHead(404);res.end();return;
  }
  const type={'.html':'text/html','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.csv':'text/csv'}[path.extname(name)];
  res.setHeader('Content-Type',type+'; charset=utf-8');
  res.end(fs.readFileSync('site/'+name));
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const url='http://127.0.0.1:'+server.address().port+'/folder/deeper/app/';
 let browser;
 const errors=[];
 try{
   browser=await chromium.launch({headless:true,args:['--disable-gpu']});
   async function page(width=1440,height=900,mobile=false){
     const p=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,acceptDownloads:true});
     p.setDefaultTimeout(3000);
     p.on('pageerror',e=>errors.push(e.message));
     p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
     await p.route('**/*',route=>{if(!route.request().url().startsWith(url)){errors.push(route.request().url());return route.abort();}return route.continue();});
     await p.goto(url);
     await p.locator('#standards tbody tr').first().waitFor();
     await p.waitForTimeout(100);
     return p;
   }
   await run(page);
   assert.deepEqual(errors,[]);
   console.log('PASS no page errors or external requests');
 } finally {
   if(browser)await browser.close();
   server.closeAllConnections();
   await new Promise(r=>server.close(r));
   console.log('Closed browser + HTTP server');
   if(errors.length)console.log(errors);
 }
}
module.exports={exercise,assert};
