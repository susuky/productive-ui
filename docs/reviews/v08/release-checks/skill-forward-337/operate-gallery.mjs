import {createServer} from 'node:http';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const root=process.env.PUBLICATION_SOURCE;
const out=process.env.PUBLICATION_EVIDENCE;
const server=createServer(async(req,res)=>{try{const p=decodeURIComponent(new URL(req.url,'http://localhost').pathname);const file=resolve(root,'docs','.'+p+(p.endsWith('/')?'index.html':''));const bytes=await readFile(file);res.writeHead(200,{'Content-Type':({'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2'})[extname(file)]||'application/octet-stream'});res.end(bytes);}catch{res.writeHead(404);res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+server.address().port;
let browser;
const record={startedAt:new Date().toISOString(),views:[],errors:[]};
try{
 await mkdir(out,{recursive:true});
 browser=await chromium.launch({channel:'chrome',headless:true});
 record.browser=browser.version();
 const page=await browser.newPage();
 page.on('pageerror',e=>record.errors.push(e.message));
 for(const width of [1440,390,320]){
  await page.setViewportSize({width,height:1000});
  await page.goto(base+'/work/');
  await page.evaluate(()=>document.fonts.ready);
  assert.equal(await page.locator('.work-card').count(),16);
  const all=await page.locator('#work-count').textContent();
  await page.getByRole('searchbox',{name:'Find a project'}).fill('銀鹽');
  const card=page.locator('.work-card:visible');
  assert.equal(await card.count(),1);
  await page.waitForFunction(()=>[...document.querySelectorAll('.work-card:not([hidden]) img')].every(i=>i.complete&&i.naturalWidth));
  const geometry=await page.evaluate(()=>({width:innerWidth,document:document.documentElement.scrollWidth,body:document.body.scrollWidth}));
  assert.ok(geometry.document<=width+1&&geometry.body<=width+1);
  await page.screenshot({path:resolve(out,'gallery-'+width+'.png')});
  const filtered=await page.locator('#work-count').textContent();
  await card.getByRole('link').click();
  await page.waitForFunction(()=>document.querySelector('#after-image')?.complete&&document.querySelector('#after-image').naturalWidth>0);
  assert.equal(new URL(page.url()).searchParams.get('case'),'silver-room');
  assert.equal(await page.locator('#product-title').textContent(),'銀鹽 Silver Room');
  record.views.push({width,all,filtered,geometry,target:page.url(),selectedView:await page.locator('#view-select').inputValue()});
 }
 assert.deepEqual(record.errors,[]);
 record.success=true;
} catch(e){record.success=false;record.error=String(e);throw e;}
finally{if(browser)await browser.close();await new Promise(r=>server.close(r));record.finishedAt=new Date().toISOString();await writeFile(resolve(out,'gallery-result.json'),JSON.stringify(record,null,2));console.log(JSON.stringify(record));}
