const fs = require('fs'),path=require('path'),http=require('http'),{chromium}=require('playwright');
module.exports=async function run(user,root='site'){
const server=http.createServer((req,res)=>{
const name=decodeURIComponent(req.url.split('?')[0].slice(6))||'index.html';
if(!req.url.startsWith('/work/')||name.includes('..')) return res.writeHead(404).end();
fs.readFile(path.join(root,name),(e,f)=>e?res.writeHead(404).end():res.writeHead(200,{'Content-Type':({js:'text/javascript',html:'text/html',css:'text/css',svg:'image/svg+xml',png:'image/png',wasm:'application/wasm'})[name.split('.').pop()]||'application/octet-stream'}).end(f))});
await new Promise(done=>server.listen(0,'127.0.0.1',done));
const origin='http://127.0.0.1:'+server.address().port;
let br;try{
br=await chromium.launch({args:['--disable-gpu']});
await user(async (width=1440)=>{
const phone=width<500;
const context=await br.newContext({viewport:{width,height:({1440:900,390:640,320:480})[width]},locale:'en-US',deviceScaleFactor:1,isMobile:phone,hasTouch:phone});
const p=await context.newPage(); p.on('filechooser',()=>console.log('chooser',width));p.on('pageerror',e=>console.log('PAGE ERROR',e)); p.setDefaultTimeout(3500);
await p.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():(console.log('blocked',r.request().url()),r.abort()));
await p.goto(origin+'/work/');await p.waitForFunction(()=>window.AppConfig?.layer);
console.log(await p.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth,devicePixelRatio,navigator.maxTouchPoints]));
return {p,context,phone,hit:i=>phone?i.tap():i.click(),shot:x=>p.screenshot({path:'output/'+width+'-'+x+'.png'}),file:async (invoke,src)=>{const wait=p.waitForEvent('filechooser');await invoke();await(await wait).setFiles(src);await p.waitForTimeout(300)}}});
}finally{await br?.close();server.closeAllConnections();server.close()}
};
