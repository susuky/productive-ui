import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {readFileSync as read,writeFileSync as write} from 'node:fs';
import assert from 'node:assert/strict';
export {read,write,assert};
export const data=JSON.parse(read('input/show.json'));
const types={html:'text/html',js:'text/javascript',css:'text/css',svg:'image/svg+xml',json:'application/json'};
export async function lab(test){
 const server=createServer((req,res)=>{
 const path=req.url.split('/').pop()||'index.html';
 if(!/^[a-zA-Z.-]+$/.test(path)||!types[path.split('.').pop()]){res.writeHead(404).end();return}
 try{res.writeHead(200,{'Content-Type':types[path.split('.').pop()]+'; charset=utf-8'});res.end(read('site/'+path))}
 catch(err){res.end()}
 }).listen(0,'127.0.0.1');
 const b=await chromium.launch({args:['--disable-gpu']});
 const url='http://127.0.0.1:'+server.address().port+'/under/test/';
 const external=[], errors=[];
 async function fresh(width,height){
 const context=await b.newContext({viewport:{width,height},isMobile:width<800,hasTouch:width<800,deviceScaleFactor:1,locale:'en-US'});
 await context.route('**/*',r=>{
 if(r.request().url().startsWith(new URL(url).origin)) return r.continue();
 external.push(r.request().url());return r.abort();
 });
 async function open(){
 const page=await context.newPage();
 page.setDefaultTimeout(4000);
 page.on('pageerror',e=>{console.error(e);errors.push(String(e))});
 await page.goto(url);
 await page.locator('.sheet-row').first().waitFor({state:'attached'});
 console.log('CSS viewport',await page.evaluate(()=>[innerWidth,innerHeight,devicePixelRatio,navigator.maxTouchPoints]));
 return page;
 }
 return {context,page:await open(),open};
 }
 try{await test(fresh);console.log({errors,external});assert.equal(errors.length+external.length,0)}
 finally{await b.close();server.closeAllConnections();server.close()}
}
