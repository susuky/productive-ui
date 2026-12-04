import { chromium } from '/tmp/productive-ui-review.h69y5U/node_modules/playwright/index.mjs';
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir, copyFile } from 'node:fs/promises';
import path from 'node:path';
import { auditInterface } from './.agents/skills/productive-ui/scripts/audit-interface.mjs';
import { measureWorkspace } from './.agents/skills/productive-ui/scripts/measure-workspace.mjs';
const root=path.dirname(new URL(import.meta.url).pathname);
const evidence=path.join(root,'evidence');
const view='/home/nvidia/ping/productive-ui/.artifacts/v08/queue-converged-view';
await mkdir(view,{recursive:true});
const server=createServer(async(req,res)=>{try{const file=path.join(root,decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/+/,'')||'index.html');res.setHeader('Content-Type',file.endsWith('.html')?'text/html':'application/octet-stream');res.end(await readFile(file))}catch{res.statusCode=404;res.end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const url='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--no-sandbox']});
const results={url,states:[],actions:[],errors:[]};
async function capture(page,name,state){
 await page.screenshot({path:path.join(evidence,name+'.png')});
 await copyFile(path.join(evidence,name+'.png'),path.join(view,name+'.png'));
 results.states.push({name,state,viewport:page.viewportSize(),audit:await page.evaluate(auditInterface),measurement:await page.evaluate(measureWorkspace,{workspace:'.workspace',records:'.record',text:'.record strong'})});
}
try {
 const desktop=await browser.newContext({viewport:{width:1440,height:900},deviceScaleFactor:1});
 const page=await desktop.newPage();page.on('pageerror',e=>results.errors.push(String(e)));
 await page.goto(url);await capture(page,'before-desktop-default','Original records; all active; REL-108 default selection; scroll 0');
 await page.getByRole('button',{name:'Blocked (3)',exact:true}).click();
 await page.locator('[data-id="REL-107"]').click();
 await capture(page,'before-desktop-active','Original records; blocked filter; REL-107; owner Alex; scroll 0');
 await page.locator('#owner').selectOption('Mina');await page.getByRole('button',{name:'Save changes',exact:true}).click();
 results.actions.push({action:'Assign REL-107 to Mina',feedback:await page.locator('#save-state').innerText()});
 await page.getByRole('button',{name:'Back to queue',exact:true}).click();await page.reload();
 results.actions.push({action:'Return and reload',filter:await page.locator('[data-filter="blocked"]').getAttribute('aria-pressed'),owner:await page.locator('#owner').inputValue(),selected:await page.locator('.record[aria-pressed="true"]').getAttribute('data-id')});
 await desktop.close();
 const mobile=await browser.newContext({viewport:{width:390,height:640},deviceScaleFactor:1,isMobile:true,hasTouch:true});
 const phone=await mobile.newPage();phone.on('pageerror',e=>results.errors.push(String(e)));
 await phone.goto(url);await capture(phone,'before-phone-default','Original records; all active; queue; scroll 0');
 await phone.locator('#status-filter').selectOption('blocked');await phone.locator('[data-id="REL-107"]').click();
 await phone.screenshot({path:path.join(evidence,'before-phone-active.png')});await copyFile(path.join(evidence,'before-phone-active.png'),path.join(view,'before-phone-active.png'));
 results.states.push({name:'before-phone-active',state:'Original records; blocked filter; REL-107; owner Alex; scroll 0',viewport:phone.viewportSize(),audit:await phone.evaluate(auditInterface),measurement:await phone.evaluate(measureWorkspace,{workspace:'.detail',text:'#detail-title'})});
 await phone.locator('#owner').selectOption('Mina');await phone.getByRole('button',{name:'Save changes',exact:true}).click();await phone.getByRole('button',{name:'Back to queue',exact:true}).click();
 results.actions.push({action:'Phone assign and return',filter:await phone.locator('#status-filter').inputValue(),owner:await phone.locator('[data-id="REL-107"] .owner').innerText(),rows:await phone.locator('.record').count()});
 await mobile.close();
 await writeFile(path.join(evidence,'before-results.json'),JSON.stringify(results,null,2));
 console.log(JSON.stringify(results,null,2));
} finally {await browser.close();server.close();}
