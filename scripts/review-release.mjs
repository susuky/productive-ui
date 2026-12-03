/* Compare the original public release with the current checkout. */
import {createServer} from 'node:http';
import {readFile,writeFile} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import {chromium} from 'playwright';
import {measureWorkspace} from '../skills/productive-ui/scripts/measure-workspace.mjs';
const roots={before:resolve('.artifacts/v02-before/repo/docs'),after:resolve('docs')};
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png'};
const server=createServer(async(req,res)=>{
  try{
    const pathname=new URL(req.url,'http://localhost').pathname;
    const path=pathname.split('/').filter(Boolean);
    const version=path.shift();
    if(!roots[version]){res.writeHead(404);res.end();return;}
    const rel=path.join('/');
    const file=resolve(roots[version],rel||'.',pathname.endsWith('/')?'index.html':'.');
    const data=await readFile(file);
    res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream'});res.end(data);
  }catch{res.writeHead(404);res.end();}
});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome',headless:true,args:['--disable-dev-shm-usage']});
const result={viewport:{width:1440,height:900},browser:browser.version(),baseline:'v0.1.0',candidate:'current checkout',before:{},after:{}};
try{
  for(const version of ['before','after']){
    const ctx=await browser.newContext({viewport:result.viewport,reducedMotion:'reduce',deviceScaleFactor:1});
    const page=await ctx.newPage();
    const base='http://127.0.0.1:'+server.address().port+'/'+version+'/';
    const r=result[version];
    await page.goto(base);
    await page.frameLocator('#demo-frame').locator('[data-ticket]').first().waitFor();
    const command=await page.locator('#install-command').boundingBox();
    r.installCommandTopPx=Math.round(command.y);
    r.installAboveFold=command.y+command.height<=result.viewport.height;
    await page.screenshot({path:'docs/assets/review-site-'+version+'.png'});
    await page.goto(base+'demo/?scene=inbox&mode=after&embed=1');
    await page.locator('#inbox-filter').waitFor();
    const m=await page.evaluate(measureWorkspace,{workspace:'[data-workspace]',records:'[data-record]',text:'.message'});
    r.workspaceHeight=m.workspace.visibleHeight;r.fullyVisibleRows=m.records.fullyVisible;
    r.visibleStatusControls=await page.locator('[data-filter],#show-archive,#inbox-filter').evaluateAll(elements=>elements.filter(e=>e.getClientRects().length>0).length);
    await page.screenshot({path:'docs/assets/review-inbox-'+version+'.png'});
    await page.locator('#inbox-search').fill('Leo');
    r.searchSelectedMatching=(await page.locator('.thread-person').innerText()).includes('Leo Martin');
    await page.locator('#inbox-search').fill('');
    await page.locator('[data-ticket="1040"]').click();
    await page.locator('#archive-ticket').click();
    await page.locator('#inbox-filter').selectOption('archived');
    r.archivedReadOnly=await page.locator('#reply-text').count()===0;
    await page.locator('#archive-ticket').click();
    await page.locator('#inbox-filter').selectOption('waiting');
    r.restoresWaitingStatus=await page.locator('[data-ticket="1040"]').count()===1;
    await ctx.close();
  }
  await writeFile('docs/release-review.json',JSON.stringify(result,null,2)+'\n');
  console.log(JSON.stringify(result,null,2));
  const after=result.after;
  if(!after.installAboveFold||!after.searchSelectedMatching||!after.archivedReadOnly||!after.restoresWaitingStatus||after.visibleStatusControls!==1)process.exitCode=1;
}finally{await browser.close();await new Promise(ok=>server.close(ok));}
