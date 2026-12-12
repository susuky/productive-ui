import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright';
const server=createServer(async (req,res)=>{
  let path='.'+(req.url==='/'?'/index.html':req.url);
  try{
    if(path.includes('..'))throw new Error();
    let file=await readFile(path);
    res.setHeader('Content-Type',({'html':'text/html; charset=utf-8','css':'text/css','js':'text/javascript','svg':'image/svg+xml','webp':'image/webp','json':'application/json'})[path.split('.').pop()]||'application/octet-stream');
    res.end(file)
  }catch{res.writeHead(404);res.end()}
});
export async function run(test){
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const url='http://127.0.0.1:'+server.address().port+'/';
 const browser=await chromium.launch({channel:'chrome',headless:true});
 console.log(browser.version());
 try{await test(async width=>{
   const context=await browser.newContext({viewport:{width,height:({1440:900,390:640,320:480})[width]||720},hasTouch:width<830,isMobile:width<830});
   const page=await context.newPage();
   page.setDefaultTimeout(2500);
   page.on('pageerror',console.error);
   await page.goto(url);
   await page.waitForSelector('#queue li');
   return page
 })}finally{await browser.close();server.close()}
}
