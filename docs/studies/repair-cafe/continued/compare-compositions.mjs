import { chromium } from '/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs';
import { createServer } from 'node:http';import {readFile,writeFile,mkdir,cp} from 'node:fs/promises';import path from 'node:path';
const root='/tmp/productive-ui-v08-novice/repair-cafe-continued',out=root+'/evidence',copies='/home/nvidia/ping/productive-ui/.artifacts/v08/novice-continued';
const server=createServer(async(req,res)=>{try{const p=new URL(req.url,'http://localhost').pathname;const f=root+'/baseline/'+(p==='/'?'index.html':p);res.setHeader('content-type',f.endsWith('.js')?'text/javascript':f.endsWith('.css')?'text/css':'text/html');res.end(await readFile(f));}catch{res.statusCode=404;res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port;
const fixture=JSON.parse(await readFile(root+'/entered-work.json','utf8'));fixture.origins[0].origin=url;
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox']});
try{
 for(const variant of ['a','b']){
 const ctx=await browser.newContext({viewport:{width:390,height:844},storageState:fixture});const page=await ctx.newPage();await page.goto(url);
 await page.addStyleTag({content:await readFile(root+'/previews/'+variant+'.css','utf8')});
 await page.evaluate(()=>{document.querySelectorAll('.session').forEach(el=>{
  const p=el.querySelector('.notes-peek');const b=document.createElement('button');b.className='note-toggle';b.setAttribute('aria-expanded','false');b.setAttribute('aria-label','Show notes for '+el.querySelector('h3').textContent);b.innerHTML='Notes <span aria-hidden="true">⌄</span>';b.onclick=()=>{const open=b.getAttribute('aria-expanded')!=='true';b.setAttribute('aria-expanded',String(open));p.classList.toggle('is-open',open)};el.querySelector('.meta').append(b);
 });});
 await page.screenshot({path:out+'/composition-'+variant+'-phone.png'});
 await page.locator('[data-id="s4"] .note-toggle').click();
 await page.locator('[data-id="s4"]').evaluate(el=>el.scrollIntoView({block:'center'}));
 await page.screenshot({path:out+'/composition-'+variant+'-active.png'});
 await page.setViewportSize({width:320,height:740});await page.evaluate(()=>scrollTo(0,0));
 await page.screenshot({path:out+'/composition-'+variant+'-narrow.png'});
 await ctx.close();
 for(const state of ['phone','active','narrow'])await cp(out+'/composition-'+variant+'-'+state+'.png',copies+'/composition-'+variant+'-'+state+'.png');
 }
}finally{await browser.close();await new Promise(r=>server.close(r));}
console.log('Rendered both compositions at 390×844 and 320×740, with the same entered fixture; opened s4 note through its visible Notes control.');