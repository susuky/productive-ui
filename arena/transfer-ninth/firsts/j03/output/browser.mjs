import { chromium } from 'playwright';
import fs from 'node:fs';
import { createServer } from 'node:http';
import { once } from 'node:events';
export const example=fs.readFileSync('input/inputs/api.txt','utf8');
export const options={headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu']};
export const sizes=[[1440,900],[390,640],[320,480]];
export async function serve(callback){
 const server=createServer((req,res)=>{
   const url=new URL(req.url,'http://localhost'), pathname=url.pathname.replace(/^\/test\/app\//,'/').replace(/\/$/,'/index.html');
   const file='site'+pathname, mime={js:'text/javascript',css:'text/css',html:'text/html',woff2:'font/woff2',png:'image/png',svg:'image/svg+xml'};
   if(!fs.existsSync(file)){res.writeHead(404);res.end();return;}
   res.setHeader('Content-Type',mime[pathname.split('.').pop()]||'text/plain'); res.end(fs.readFileSync(file));
 });
 server.listen(0,'127.0.0.1');await once(server,'listening');
 try {await callback('http://127.0.0.1:'+server.address().port)} finally{server.closeAllConnections();server.close()}
}
export async function run(callback,screens=sizes) {
 await serve(async origin=>{
 const browser=await chromium.launch(options);
 try {
 console.log(process.version,browser.version());
 for(const [width,height] of screens){
 const mobile=width<600;
 const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile,locale:'en-US',serviceWorkers:'block',permissions:['clipboard-read','clipboard-write']});
 const errors=[]; await context.route('**/*',route=>{const url=route.request().url(); if(url.startsWith(origin+'/')||url.startsWith('blob:')||url.startsWith('data:'))return route.continue();errors.push('outbound '+url);return route.abort()});
 const page=await context.newPage();page.setDefaultTimeout(3000);
 page.on('pageerror',e=>errors.push(e.message));await page.goto(origin+'/test/app/');await page.locator('canvas').waitFor();
 const shot=name=>page.screenshot({path:'output/'+name+'-'+width+'.png'}),id=name=>page.getByTestId(name);
 const press=locator=>mobile?locator.tap():locator.click();
 const paste=async text=>{await page.evaluate(t=>navigator.clipboard.writeText(t),text);await page.keyboard.press('Control+v')};
 console.log('CSS viewport',await page.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth,devicePixelRatio,window.__asciiflow__.getCellSize()]));
 try{await callback({page,width,height,context,mobile,press,shot,id,paste,origin,errors});}catch(e){console.error(e);process.exitCode=1}finally{if(errors.length){console.log(errors);process.exitCode=1}await context.close()}
 }
 }finally{await browser.close()}
 });
}
