import {chromium} from 'playwright';
import {createServer} from 'node:http';
import fs from 'node:fs';
export async function journey(action){
 const srv=createServer((req,res)=>{
 const name=req.url.slice(1).split('?')[0],path=name.endsWith('/')?name+'index.html':name;
 if (!/^(site|input)\/[a-z.]+$/.test(path)||!fs.existsSync(path)) return res.writeHead(404).end();
 res.setHeader('content-type',({'html':'text/html','css':'text/css','js':'text/javascript','json':'application/json'})[path.split('.').pop()]+'; charset=utf-8');res.end(fs.readFileSync(path));});
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 let browser;
 try{
 browser=await chromium.launch({args:['--disable-gpu','--no-sandbox'],headless:true});
 const base='http://127.0.0.1:'+srv.address().port+'/';
 const open=async (w=320,h=568,target='site')=>{
 const context=await browser.newContext({viewport:{width:w,height:h},hasTouch:w<800,isMobile:w<800});
 const p=await context.newPage();
 p.setDefaultTimeout(4000);
 p.on('pageerror',e=>console.error('pageerror',e));
 await p.goto(base+target+'/');await p.waitForSelector('#paper [data-id]');
 return p;
 };
 await action(open,browser,base);
 }finally{await browser?.close();srv.closeAllConnections();srv.close();}
}
