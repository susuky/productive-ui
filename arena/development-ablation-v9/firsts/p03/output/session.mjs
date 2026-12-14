import {chromium} from "playwright";
import http from "node:http";
import fs from "node:fs";
import {once} from "node:events";
export async function run(folder,main){
const server=http.createServer((req,res)=>{
 const file=req.url.split('?')[0].split('/').pop()||'index.html';
 if(!['index.html','desk.css','desk.js','show.json'].includes(file)){res.writeHead(404).end();return}
 res.setHeader('content-type',({'html':'text/html','css':'text/css','js':'text/javascript','json':'application/json'})[file.split('.').pop()]+'; charset=utf-8');
 res.end(fs.readFileSync(folder+'/'+file));
}).listen(0,'127.0.0.1');
await once(server,'listening');
let browser;
try{
browser=await chromium.launch({args:['--disable-gpu']});
async function open(width,sub=width===320){
 const height=({1440:900,390:640,320:480})[width];
 const ctx=await browser.newContext({viewport:{width,height},isMobile:width<900,hasTouch:width<900,locale:'en-US',deviceScaleFactor:1,acceptDownloads:true});
 const p=await ctx.newPage();
 p.on('pageerror',err=>console.error(err));
 p.setDefaultTimeout(3500);
 await p.goto('http://127.0.0.1:'+server.address().port+(sub?'/show/':'/'));
 await p.locator('#go:enabled').waitFor();
 async function act(sel){let l=p.locator(sel);if(width<900)await l.tap();else {await l.focus();await p.keyboard.press('Enter')}}
 async function snap(name){
 const path='output/'+name+'-'+width+'.png';await p.screenshot({path});
 console.log(name,width,await p.evaluate(()=>({current:document.querySelector('.current')?.textContent,focus:document.activeElement.id||document.activeElement.className,scroll:['caller','liveCue','following','rows'].map(i=>{const x=document.getElementById(i);return [x.scrollTop,x.clientHeight,x.scrollHeight]}),goTop:document.querySelector('#go').getBoundingClientRect().top})));
 }
 return {p,act,snap,ctx};
}
await main(open);
} finally { if(browser) await browser.close();server.closeAllConnections();server.close()}
}
