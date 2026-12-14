import {chromium} from "playwright"
import http from "node:http"
import fs from "node:fs"
export const desktop=[1440,900],tiny=[320,480],phone=[390,640];
const serving=http.createServer((req,res)=>{
 let path=req.url.split('?')[0].slice('/samples/warp/'.length)||'index.html'
 if(!path.includes("..") && fs.existsSync('site/'+path) && fs.statSync('site/'+path).isFile()){
  const kind={html:"text/html",css:"text/css",js:"text/javascript",json:"application/json",csv:"text/csv",svg:"image/svg+xml"}[path.split('.').at(-1)]
  res.writeHead(200,{'Content-Type':(kind||'text/plain')+'; charset=utf-8'});res.end(fs.readFileSync('site/'+path));
 }else {res.writeHead(404);res.end()}
})
export async function run(test){
 await new Promise(r=>serving.listen(0,'127.0.0.1',r))
 const origin='http://127.0.0.1:'+serving.address().port
 const browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless:true,args:['--disable-gpu']})
 try{
 const open=async([width,height],go=true)=>{
 let mob=width<800
 const ctx=await browser.newContext({viewport:{width,height},locale:'en-US',deviceScaleFactor:1,isMobile:mob,hasTouch:mob,serviceWorkers:'block'})
 await ctx.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort())
 const p=await ctx.newPage();p.setDefaultTimeout(3200); p.on('pageerror',err=>console.error('pageerror',err.message));p.on('console',msg=>{if(msg.type()==='error') console.error(msg.text())})
 if(go)await p.goto(origin+'/samples/warp/')
 console.log('CSS', await p.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth]))
 return p}
 await test(open,origin)
 } finally {await browser.close();serving.close()}
}
export const shot=(p,name)=>p.screenshot({path:'output/'+name+'.png'})
