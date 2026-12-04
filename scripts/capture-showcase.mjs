import {createServer} from 'node:http';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const root=resolve('docs'),out=resolve('.artifacts/v08-release');
await mkdir(out,{recursive:true});
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.jpg':'image/jpeg','.png':'image/png','.woff2':'font/woff2','.json':'application/json'};
const server=createServer(async(req,res)=>{try{const u=new URL(req.url,'http://localhost');if(u.pathname==='/favicon.ico'){res.writeHead(204);res.end();return;}const p=resolve(root,'.'+decodeURIComponent(u.pathname)+(u.pathname.endsWith('/')?'index.html':''));const data=await readFile(p);res.writeHead(200,{'Content-Type':types[extname(p)]||'application/octet-stream'});res.end(data);}catch{res.writeHead(404);res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+server.address().port,browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome',headless:true,args:['--no-sandbox']});
const report={observedAt:new Date().toISOString(),browser:browser.version(),captures:[],errors:[]};
try{
 for(const [name,path,width,height,target]of[
 ['margin','/studies/margin/',1440,1000,'docs/assets/margin-desktop.jpg'],
 ['queue','/arena/candidates/queue-productive-ui-v08-1/',1200,780,'docs/assets/queue-feature.jpg'],
 ['home','/',1440,1000,'docs/assets/showcase.jpg'],
 ['home-phone','/',390,844,out+'/home-phone.jpg'],
 ['home-narrow','/',320,568,out+'/home-narrow.jpg'],
 ['social','/',1200,630,'docs/assets/social.png'],
 ['squoosh','/studies/squoosh/',1440,900,out+'/squoosh-desktop.jpg'],
 ['squoosh-phone','/studies/squoosh/',390,844,out+'/squoosh-phone.jpg'],
 ['squoosh-narrow','/studies/squoosh/',320,568,out+'/squoosh-narrow.jpg']
 ]){
  const ctx=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,reducedMotion:'reduce',hasTouch:width<760}),page=await ctx.newPage();
  page.on('pageerror',e=>report.errors.push({name,error:e.message}));
  await page.goto(base+path);
  await page.evaluate(()=>document.fonts.ready);
  await page.waitForFunction(()=>[...document.images].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.y<innerHeight;}).every(e=>e.complete&&e.naturalWidth>0));
  await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,name+' overflow');
  await page.screenshot({path:target,...(target.endsWith('.jpg')?{quality:90}:{})});
  if(name==='margin')await page.locator('.hero-art').screenshot({path:'docs/assets/margin-v08-feature.jpg',quality:94});
  report.captures.push({name,viewport:{width,height},file:target});
  if(name.startsWith('squoosh')){
   await page.getByRole('button',{name:'Before',exact:true}).click();
   assert.match(await page.locator('#study-image').getAttribute('src'),/before-.*-settings/);
   if(width<760)await page.getByRole('combobox',{name:'Viewport',exact:true}).selectOption('desktop');
   else await page.getByRole('button',{name:'Phone',exact:true}).click();
   await page.getByRole('button',{name:'After',exact:true}).click();
   await page.reload();
   await page.locator('#study-image').waitFor();
   assert.match(await page.locator('#study-image').getAttribute('src'),new RegExp('accessibility-finish/after-'+(width<760?'desktop':'phone')+'\\.jpg$'));
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,name+' comparison overflow');
  }
  await ctx.close();
 }
 assert.deepEqual(report.errors,[]);
 await writeFile(out+'/capture-results.json',JSON.stringify(report,null,2)+'\n');
 console.log(JSON.stringify(report,null,2));
}finally{await browser.close();await new Promise(r=>server.close(r));}
