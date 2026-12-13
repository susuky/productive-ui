const {chromium} = require('playwright');
const fs = require('fs');
const http = require('http');
const assert = require('node:assert/strict');
const path = require('path');
const base = '/tools/graph/';
const mime = {'.css':'text/css','.js':'application/javascript','.svg':'image/svg+xml','.html':'text/html'};
module.exports = async function run(test) {
 const server = http.createServer((req,res) => {
   const pathname = decodeURIComponent(new URL(req.url,'http://localhost').pathname);
   if (!pathname.startsWith(base)) {res.writeHead(404);return res.end();}
   const file = path.join('site',pathname.slice(base.length) || 'index.html');
   if(!fs.existsSync(file)) {res.writeHead(404);return res.end();}
   res.writeHead(200,{'content-type':mime[path.extname(file)]||'text/plain'});
   fs.createReadStream(file).pipe(res);
 });
 await new Promise(done=>server.listen(0,'127.0.0.1',done));
 const origin='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu']});
 const errors=[];
 const outside=[];
 const prefix=process.argv[2]||'first';
 fs.mkdirSync('output/'+prefix,{recursive:true});
 const url=origin+base;
 const page=async(width,height,suffix='')=>{
   const touch=width<760;
   const p=await browser.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch,deviceScaleFactor:1,locale:'en-US'});
   await p.route('**/*',r=>{
     if (r.request().url().startsWith(origin+'/')) return r.continue();
     outside.push(r.request().url());return r.abort();
   });
   p.setDefaultTimeout(4000);
   p.on('pageerror',e=>{errors.push(e.message);console.error('PAGEERROR',e)});
   p.on('console',m=>{if(m.type()==='error')console.log('console error',m.text())});
   p.shot=label=>p.screenshot({path:'output/'+prefix+'/'+width+'-'+label+'.png'});
   p.act=target=>touch?p.tap(target):p.click(target);
   p.node=id=>p.locator('g.node').filter({has:p.locator('title',{hasText:new RegExp('^'+id+'$')})});
   p.pick=async id=>{touch?await p.node(id).tap():await p.node(id).click();await p.waitForFunction(i=>document.querySelector('#node-list').value===i,id,{timeout:1300});};
   p.state=()=>p.evaluate(()=>({node:document.querySelector('#node-list').value, note:document.querySelector('#note').value, incoming:document.querySelector('#incoming ul').innerText,outgoing:document.querySelector('#outgoing ul').innerText, engine:document.querySelector('#engine select').value,source:GraphvizOnline.editor.getValue()}));
   p.size=()=>p.evaluate(()=>({width:innerWidth,height:innerHeight,client:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth,mode:document.documentElement.dataset.mode,body:document.body.offsetWidth}));
   await p.goto(suffix.startsWith('http')?suffix:url+suffix);
   await p.waitForSelector('#review svg g.node');
   await p.waitForTimeout(140);
   console.log('viewport',await p.size());
   return p;
 };
 try {
   await test({browser,page,url,origin,assert,fs,prefix});
   assert.deepEqual(errors,[]);assert.deepEqual(outside,[]);
   console.log('PASS, no external requests and no uncaught browser errors.');
 }catch(e){console.error(e);process.exitCode=1;}
 finally{
   console.log({outside,errors});
   if(process.exitCode) for(const context of browser.contexts())for(const p of context.pages())await p.shot('failure').catch(()=>{});
   await browser.close();
   server.close();
 }
};
