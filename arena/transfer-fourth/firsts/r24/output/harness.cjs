const {chromium}=require('playwright'), http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict');
const sample=JSON.parse(fs.readFileSync('input/samples/round.json','utf8'));
const prefix='/local/venue/';
const errors=[],traffic=[];
async function run(task) {
 const srv=http.createServer((req,res)=>{
  const doc=new URL(req.url,'http://localhost').pathname,file=doc.slice(prefix.length)||'index.html';
  if(!doc.startsWith(prefix)||!fs.existsSync('site/'+file)||!fs.statSync('site/'+file).isFile()){res.writeHead(404);res.end('missing');return}
  res.writeHead(200,{'Content-Type':{'.js':'text/javascript','.html':'text/html; charset=utf-8','.css':'text/css','.svg':'image/svg+xml','.png':'image/png'}[path.extname(file)]||'text/plain'});
  fs.createReadStream('site/'+file).pipe(res);
 });
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 let browser;
 try {
  const origin='http://127.0.0.1:'+srv.address().port;
  const url=origin+prefix;
  browser=await chromium.launch({headless:true});
  const open=async(w=1440,h=900,mobile=false)=>{
   const page=await browser.newPage({viewport:{width:w,height:h},isMobile:mobile,hasTouch:mobile,acceptDownloads:true});
   page.setDefaultTimeout(3800);
   page.on('pageerror',e=>errors.push(e.message));
   page.on('console',e=>{if(e.type()==='error')errors.push(e.text())});
   await page.route('**/*',route=>{const u=route.request().url();if(u.startsWith(url)||u.startsWith('blob:')||u.startsWith('data:'))return route.continue();traffic.push(u);return route.abort()});
   await page.goto(url); await page.waitForFunction(()=>!!window.venueMap);
   return page;
  };
  const shot=async(page,name)=>{await page.waitForTimeout(250);await page.screenshot({path:'output/'+name+'.png'});const w=await page.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth);assert.equal(w,0);};
  await task({open,shot,sample,assert,fs});
  assert.deepEqual(errors,[]);assert.deepEqual(traffic,[]);console.log('No page errors, console errors or requests outside site');
 } finally {if(browser)await browser.close();await new Promise(r=>srv.close(r));}
}
module.exports=task=>run(task).catch(err=>{console.error(err);process.exitCode=1});
