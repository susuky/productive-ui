import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const directory=path.join('output',process.argv[2]);
await fs.mkdir(directory);
const base='/clubs/riverside/';
const root=path.resolve('site');
const server=http.createServer(async(req,res)=>{
  const name=new URL(req.url,'http://127.0.0.1').pathname;
  const local=path.resolve(root,name.slice(base.length)||'index.html');
  if(!name.startsWith(base)||!local.startsWith(root+'/'))return res.writeHead(404).end();
  try{
    const body=await fs.readFile(local);
    const mime={'.html':'text/html','.css':'text/css','.js':'application/javascript','.svg':'image/svg+xml'};
    res.writeHead(200,{'content-type':(mime[path.extname(local)]||'text/plain')+'; charset=utf-8'}).end(body);
  }catch(e){res.writeHead(404).end()}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const origin='http://127.0.0.1:'+server.address().port, url=origin+base;
let browser;
const report={startedAt:new Date().toISOString(),url,checks:[],errors:[],blocked:[]};
const writeReport=async()=>fs.writeFile(path.join(directory,'report.json'),JSON.stringify(report,null,2));
const viewports=[[1440,900],[390,640],[320,480]];
async function context(width,height){
  const mobile=width<700;
  const ctx=await browser.newContext({viewport:{width,height},locale:'en-US',deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile,acceptDownloads:true,serviceWorkers:'block'});
  await ctx.route('**/*',route=>{
    if(new URL(route.request().url()).origin===origin)return route.continue();
    report.blocked.push(route.request().url());return route.abort();
  });
  const page=await ctx.newPage();
  page.setDefaultTimeout(4000);
  page.on('pageerror',e=>report.errors.push({width,msg:e.stack}));
  page.on('console',m=>{if(m.type()==='error')report.errors.push({width,msg:m.text()})});
  await page.goto(url);
  return {ctx,page};
}
try{
  browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless:true,args:['--disable-gpu']});
  report.browser=browser.version();
  const desktopFile='output/final/1440-keyboard-only.json';
  const phoneFile=path.join(directory,'mobile-edits.json');
  const desktopData=JSON.parse(await fs.readFile(desktopFile,'utf8'));
  const {page:m,ctx:phone}=await context(320,480);
  const tap=sel=>m.locator(sel).tap();
  await tap('header [data-act=files]');
  const [upload]=await Promise.all([m.waitForEvent('filechooser'),tap('dialog [data-act=import]')]);
  await upload.setFiles(desktopFile);
  await tap('dialog [data-act=accept]');
  assert.equal(await m.locator('#events [aria-pressed=true]').getAttribute('data-id'),'E100');
  assert.equal(await m.locator('#boards .bench [data-row=E100-S014]').count(),1);
  await tap('#boards .bench [data-row=E100-S014] .entry');
  await tap('dialog [data-act=restore]');
  await tap('dialog [data-act=place][data-h="2"][data-l="6"]');
  assert.equal(await m.locator('#boards .scratched').count(),0);
  assert.equal(await m.locator('#boards [data-row=E100-S014] .clock').innerText(),'Unseeded');
  await m.screenshot({path:path.join(directory,'mobile-after-restore.png')});
  await tap('header [data-act=files]');
  const [download]=await Promise.all([m.waitForEvent('download'),tap('dialog [data-act=json]')]);
  await download.saveAs(phoneFile);
  await phone.close();
  const phoneData=JSON.parse(await fs.readFile(phoneFile,'utf8'));
  assert.deepEqual(phoneData.originalEntries,desktopData.originalEntries);
  assert.deepEqual(phoneData.meet,desktopData.meet);
  assert.deepEqual(phoneData.entries,desktopData.entries.map(r=>r.entry_id==='E100-S014'?{...r,status:'entered',heat:2,lane:6}:r));
  report.checks.push('Desktop file to 320x480 touch. Restored previously scratched Mason Wu into vacant Heat 2 lane 6; all 19 other current entries and all 20 original entries identical.');
  const {page:d,ctx:desk}=await context(1440,900);
  const [chooser]=await Promise.all([d.waitForEvent('filechooser'),d.locator('header [data-act=import]').click()]);
  await chooser.setFiles(phoneFile);
  await d.locator('dialog [data-act=accept]').click();
  await d.reload();
  assert.equal(await d.locator('#boards .board').nth(1).locator('.row').nth(5).getAttribute('data-row'),'E100-S014');
  assert.equal(await d.locator('#boards [data-row=E100-S006] .clock').innerText(),'02:11.87');
  assert.equal(await d.locator('#boards .scratched').count(),0);
  await d.screenshot({path:path.join(directory,'desktop-after-mobile.png')});
  await desk.close();
  report.checks.push('Phone file to a clean 1440x900 desktop. Both the desktop correction and phone restoration are present after reload.');
  console.log(report);
}catch(e){report.failure=e.stack;throw e}
finally{
  if(browser)await browser.close();
  server.close();
  report.endedAt=new Date().toISOString();
  await writeReport();
}
