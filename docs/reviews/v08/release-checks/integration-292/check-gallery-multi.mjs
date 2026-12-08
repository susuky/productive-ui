import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {resolve,extname,relative,sep} from 'node:path';
import {chromium} from 'playwright';
const root='/home/nvidia/ping/productive-ui',docs=resolve(root,'docs'),out=resolve(root,'evidence/v08/release-checks/integration-292/gallery-multi-native');
await mkdir(out,{recursive:true});
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2'};
const server=createServer(async(req,res)=>{try{const u=new URL(req.url,'http://localhost').pathname;const p=resolve(docs,'.'+u+(u.endsWith('/')?'index.html':''));assert(!relative(docs,p).startsWith('..'+sep));const b=await readFile(p);res.writeHead(200,{'Content-Type':mime[extname(p)]||'application/octet-stream'});res.end(b);}catch{res.writeHead(404);res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const report={startedAt:new Date().toISOString(),browser:browser.version(),cases:[],complete:false};
try{
 for(const [folder,expected] of [['shoe-refinement-281',52],['ordinary-refinement-284',206],['cue-refinement-295',14]])for(const width of [1440,390,320])for(const javascript of [true,false]){
  const context=await browser.newContext({viewport:{width,height:900},javaScriptEnabled:javascript,deviceScaleFactor:1});
  const page=await context.newPage();const failures=[];page.on('pageerror',e=>failures.push(e.message));page.on('response',r=>{if(r.status()>=400)failures.push(r.url()+' '+r.status());});
  try{
   await page.goto('http://127.0.0.1:'+server.address().port+'/reviews/v08/'+folder+'/',{waitUntil:'load'});
   const images=page.locator('img'),count=await images.count();assert.equal(count,expected);
   for(let i=0;i<count;i++)await images.nth(i).scrollIntoViewIfNeeded();
   await page.waitForFunction(()=>[...document.images].every(i=>i.complete&&i.naturalWidth>0));
   const geometry=await page.evaluate(()=>({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,images:[...document.images].map(i=>({src:i.getAttribute('src'),width:i.naturalWidth,height:i.naturalHeight})),visibleFigures:[...document.querySelectorAll('figure')].filter(e=>e.getClientRects().length).length}));
   assert(geometry.scrollWidth<=width+1,'horizontal overflow '+width+'/'+javascript);assert.equal(failures.length,0,JSON.stringify(failures));
   await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:resolve(out,folder+'-'+width+'-'+(javascript?'js':'no-js')+'.png')});
   report.cases.push({folder,width,javascript,geometry,failures});await writeFile(resolve(out,'report.json'),JSON.stringify(report,null,2)+'\n');
  }finally{await context.close();}
 }
 report.complete=true;
}catch(e){report.failure=e.stack;process.exitCode=1;}
finally{await browser.close();await new Promise(r=>server.close(r));report.browserClosed=true;report.serverClosed=true;report.finishedAt=new Date().toISOString();await writeFile(resolve(out,'report.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({complete:report.complete,cases:report.cases.length,failure:report.failure||null}));}
