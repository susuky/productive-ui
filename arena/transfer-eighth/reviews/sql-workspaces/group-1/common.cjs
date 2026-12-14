const {chromium}=require("playwright"),fs=require('fs'),path=require('path'),http=require('http');
const aliases=['Y15','Y01','Y06','Y34'],sizes=[[1440,900],[390,640],[320,480]],wait=ms=>new Promise(r=>setTimeout(r,ms)),write=(f,o)=>fs.writeFileSync(f,JSON.stringify(o,null,2)+'\n'),read=f=>JSON.parse(fs.readFileSync(f,'utf8')),time=()=>new Date().toISOString()
const MIME={html:'text/html;charset=utf-8',css:'text/css',js:'text/javascript',mjs:'text/javascript',wasm:'application/wasm',json:'application/json',sql:'text/plain;charset=utf-8',sqlite:'application/octet-stream',svg:'image/svg+xml',ico:'image/x-icon',png:'image/png',woff2:'font/woff2',woff:'font/woff'}
async function withBrowser(a,fn){
 if(!aliases.includes(a)) throw Error(a);
 const root=path.resolve('../..',a)
 const server=http.createServer((req,res)=>{
 let f=decodeURIComponent(new URL(req.url,'http://127.0.0.1/').pathname).replace(/^\/site\//,'/'); if(f.endsWith('/')) f+='index.html';
 f=path.resolve(root,'.'+f);if(!f.startsWith(root+'/')){res.writeHead(403);res.end();return}
 fs.readFile(f,(err,data)=>{if(err){res.writeHead(404);res.end();return};res.setHeader('Content-Type',MIME[f.split('.').pop()]||'application/octet-stream');res.end(data)})})
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port
 let browser;
 try {
 browser=await chromium.launch({headless:true});console.log(time(),a,browser.version(),origin);
 const fresh=async ([width,height],url='#fixtures/workshop.sqlite',existing=null)=>{
 const c=existing||await browser.newContext({viewport:{width,height},locale:'en-US',deviceScaleFactor:1,isMobile:width<500,hasTouch:width<500,serviceWorkers:'block',acceptDownloads:true});
 if(!existing)await c.route('**/*',route=>{const u=new URL(route.request().url());return (u.origin===origin||['blob:','data:'].includes(u.protocol))?route.continue():route.abort()})
 const p=await c.newPage();p.setDefaultTimeout(2600);p.on('pageerror',e=>console.error('pageerror',e.message));p.on('dialog',async d=>{console.log('Dialog',d.message());await d.accept()})
 const L=s=>p.locator(s),K=k=>p.keyboard.press(k),go=async (u='index.html')=>{await p.goto(origin+'/site/'+u); await wait(500)},tap=async s=>{const el=typeof s==='string'?L(s):s;if(width<500) await el.tap();else await el.click()},type=async text=>{await K('Control+a');if(text)await p.keyboard.insertText(text);else await K('Backspace')},metrics=()=>p.evaluate(()=>({actualViewport:[innerWidth,innerHeight],visualViewportScale:visualViewport.scale})),snap=async f=>p.screenshot({path:f,timeout:6000}),see=async (text=true)=>console.log((text? (await L('body').innerText()).slice(0,1200)+'\n':'')+await p.evaluate(()=>Array.from(document.querySelectorAll('button,[role=button],a,input,textarea,select,[contenteditable],label,[tabindex],summary')).filter(e=>e.getClientRects().length).map(e=>[e.tagName.toLowerCase(),e.id?'#'+e.id:'',e.getAttribute('role'),e.getAttribute('placeholder'),e.getAttribute('aria-label'),e.title,e.innerText?.trim().slice(0,50),e.value?.slice(0,60)].filter(Boolean).join(' ')).join('\n'))),close=async()=>c.close()
 await go(url);return {p,c,L,K,go,tap,type,metrics,see,snap,close,width,height,a,origin}
 }
 await fn(fresh,browser,origin);
 }finally{if(browser)await browser.close();server.closeAllConnections();server.close()}
}
module.exports={aliases,sizes,wait,write,read,time,withBrowser,fs,path};

