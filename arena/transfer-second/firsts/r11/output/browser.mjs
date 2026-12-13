import { chromium } from 'playwright';
import { createServer } from 'node:http';
import {readFile} from 'node:fs/promises';
export async function test(f){
 const server=createServer(async (req,res)=>{
  const n=req.url.split('/').at(-1)||'index.html';
  try{
   const data=await readFile('./site/'+n);
   res.setHeader('Content-Type',({'html':'text/html; charset=UTF-8','css':'text/css','js':'text/javascript','ttf':'font/ttf'})[n.split('.').at(-1)]||'text/plain');
   res.end(data);
  }catch{res.writeHead(404);res.end()}
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 let b;
 try{
  b=await chromium.launch({args:['--disable-gpu']});
  const url='http://127.0.0.1:'+server.address().port+'/club/heat/';
  const client=async(width=1280,height=800)=>{
    const c=await b.newContext({viewport:{width,height},hasTouch:width<600});
    const p=await c.newPage();p.setDefaultTimeout(2600);
    p.on('pageerror',err=>console.error('PAGE',err.message));await p.goto(url);
    await p.evaluate(()=>document.fonts.ready);
    return p;
  };
  await f(client);
 }finally{await b?.close();server.closeAllConnections();server.close()}
}
