import {createServer} from 'node:http';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import {createRequire} from 'node:module';
const root='/home/nvidia/ping/productive-ui',base=resolve(root,'.artifacts/sole-skill-cold-240'),out=resolve(root,'evidence/v08/sole-skill-cold-240');
const require=createRequire(root+'/package.json'),{chromium}=require('playwright');
await mkdir(out,{recursive:true});
const server=createServer(async(req,res)=>{try{const path=resolve(base,'.'+new URL(req.url,'http://x').pathname);const data=await readFile(path);res.setHeader('Content-Type',({'.html':'text/html;charset=utf-8','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.svg':'image/svg+xml'})[extname(path)]||'application/octet-stream');res.end(data);}catch{res.statusCode=404;res.end('Not found');}});
let browser;
try{
 await new Promise(r=>server.listen(24720,'127.0.0.1',r));
 browser=await chromium.launch({headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--no-sandbox']});
 for(const [label,viewport] of [['desktop',{width:1440,height:900}],['phone',{width:390,height:844}]]){
  const context=await browser.newContext({viewport});const page=await context.newPage();
  for(const mode of ['ledger','queue']){await page.goto('http://127.0.0.1:24720/exploration.html?mode='+mode);await page.locator('main h1').waitFor();await page.screenshot({path:resolve(out,'direction-'+mode+'-'+label+'.png')});}
  await page.goto('http://127.0.0.1:24720/brand/material-preview.html');await page.locator('.pui-record').first().waitFor();await page.screenshot({path:resolve(out,'materials-'+label+'.png')});
  await context.close();
 }
 const context=await browser.newContext({viewport:{width:1440,height:900}});const page=await context.newPage();
 await page.goto('https://oil-ui-gallery.vercel.app/works/vesper/live/index.html',{waitUntil:'networkidle',timeout:45000});
 await page.screenshot({path:resolve(out,'reference-vesper-desktop.png')});
 await writeFile(resolve(out,'reference-visible.txt'),await page.locator('body').innerText());
 await page.setViewportSize({width:390,height:844});await page.screenshot({path:resolve(out,'reference-vesper-phone.png')});
 await context.close();
 console.log(JSON.stringify({success:true,files:['direction-ledger-desktop.png','direction-ledger-phone.png','direction-queue-desktop.png','direction-queue-phone.png','materials-desktop.png','materials-phone.png','reference-vesper-desktop.png','reference-vesper-phone.png','reference-visible.txt']}));
}catch(e){console.error(e.stack);process.exitCode=1;}finally{await browser?.close();await new Promise(r=>server.close(r));}
