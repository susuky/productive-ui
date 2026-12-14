import {chromium} from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
export const sql = "SELECT w.title, p.name, p.email, b.status, b.paid_twd, b.note\nFROM bookings b JOIN people p USING(person_id) JOIN workshops w USING(workshop_id)\nWHERE b.workshop_id = 11\nORDER BY b.booking_id;";
export async function run(root, fn) {
 const server=http.createServer((req,res)=>{
  const file=path.resolve(root, './'+new URL(req.url,'http://localhost').pathname.replace(/^\/play\//,'/').replace(/\/$/,'/index.html'));
  if(!file.startsWith(path.resolve(root)+'/')||!fs.existsSync(file)){res.writeHead(404);res.end();return}
  res.setHeader('Content-Type',({'.html':'text/html','.js':'application/javascript','.css':'text/css','.wasm':'application/wasm','.svg':'image/svg+xml','.png':'image/png'})[path.extname(file)]||'application/octet-stream');
  fs.createReadStream(file).pipe(res)
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 let browser;
 try{
  browser=await chromium.launch({args:['--disable-gpu']});
  const base='http://127.0.0.1:'+server.address().port+'/';
  async function page(width,height) {
   const context=await browser.newContext({viewport:{width,height},locale:'en-US',deviceScaleFactor:1,isMobile:width<750,hasTouch:width<750});
   const p=await context.newPage();p.setDefaultTimeout(4000);
   p.on('pageerror',e=>console.error('pageerror:',e.message));
   p.hit=s=>p.locator(s)[width<750?'tap':'click']();
   p.snap=async name=>{await p.waitForTimeout(125);await p.screenshot({path:'output/'+name+'.png'});}
   p.ready=async()=>p.waitForFunction(()=>document.querySelector('#persistence')?.textContent.includes('Saved'));
   p.load=async(url='')=>{await p.goto(base+url);await p.ready()};
   return p;
  }
  await fn(page,base);
 }finally{await browser?.close();server.close()}
}
