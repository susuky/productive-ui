const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),{chromium}=require('playwright');
const out='review/group-1',fixture='original/show.json';
const aliases=['Y22','Y26','Y19','Y25'],vps=[[1440,900],[390,640],[320,480]],file=(p,data)=>fs.writeFileSync(p,JSON.stringify(data,null,2)+'\n');
const serve=http.createServer((req,res)=>{
 let route=decodeURIComponent(new URL(req.url,'http://localhost').pathname).slice(1);
 if (!aliases.some(x=>route.startsWith(x+'/'))||route.includes('..')||!fs.existsSync(route)||!fs.statSync(route).isFile()){res.writeHead(404);res.end();return}
 res.writeHead(200,{'content-type':({html:'text/html',js:'text/javascript',css:'text/css',json:'application/json',svg:'image/svg+xml',woff2:'font/woff2',png:'image/png',mjs:'text/javascript'})[path.extname(route).slice(1)]||'application/octet-stream'});fs.createReadStream(route).pipe(res)
});
async function main(fn){
 await new Promise(res=>serve.listen(0,'127.0.0.1',res));
 const origin='http://127.0.0.1:'+serve.address().port;
 const browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless:true,args:['--disable-gpu']});
 const session=async(a,[width,height],dir,label='source',log=[])=>{
 const viewport={width,height},mobile=width<500;
 const context=await browser.newContext({viewport,deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile,locale:'en-US',serviceWorkers:'block',acceptDownloads:true});
 const url=origin+'/'+a+'/index.html';
 const network=[];
 await context.route('**/*',route=>{let u=route.request().url();if(new URL(u).origin===origin)return route.continue();network.push(u);return route.abort()});
 await context.routeWebSocket(/.*/,s=>s.close());
 fs.mkdirSync(dir,{recursive:true});
 let p; const wait=ms=>p.waitForTimeout(ms);
 const open=async()=>{p=await context.newPage();p.setDefaultTimeout(2600);
 p.on('dialog',async d=>{log.push('dialog '+d.message());await d.accept()});await p.goto(url);await wait(250);};
 await open();
 const meta=async()=>({configuredViewport:viewport,...await p.evaluate(()=>({actualViewport:{width:innerWidth,height:innerHeight},visualViewportScale:visualViewport.scale,scrollWidth:document.documentElement.scrollWidth})),browser:browser.version(),origin,blockedExternalRequests:network,label});
 const shot=async(name,ms=100)=>{await wait(ms);await p.screenshot({path:dir+'/'+name+'.png'})};
 const body=()=>p.locator('body').innerText();
 const aria=()=>p.locator('body').ariaSnapshot();
 const btn=(name)=>p.getByRole('button',{name,exact:typeof name==='string'}),txt=(name)=>p.getByText(name,{exact:typeof name==='string'}),role=(type,name)=>p.getByRole(type,{name,exact:typeof name==='string'});
 const tap=async(loc,title)=>{if(typeof loc==='string'||loc instanceof RegExp)loc=btn(loc);let target=title||loc.toString(); if(mobile)await loc.tap();else await loc.click();log.push((mobile?'tap ':'click ')+target);await wait(110)};
 const key=async k=>{await p.keyboard.press(k);log.push('key '+k);await wait(90)};
 const put=async(loc,value)=>{await tap(loc);await loc.fill(value);log.push('input '+value);await wait(90)};
 const choose=async(loc,entry)=>{await loc.selectOption(entry);log.push('select '+JSON.stringify(entry));await wait(90)};
 const load=async(loc,name=fixture)=>{let choice=p.waitForEvent('filechooser',{timeout:3800});choice.catch(()=>{});await tap(loc);await (await choice).setFiles(name);log.push('open '+name);await wait(370)};
 const save=async(loc,name)=>{let dl=p.waitForEvent('download',{timeout:4000});dl.catch(()=>{});await tap(loc);let val=await dl;await val.saveAs(dir+'/'+name);log.push('download '+val.suggestedFilename()+' -> '+name);await wait(130);return dir+'/'+name};
 const close=()=>context.close();
 return {a,get p(){return p},context,dir,width,height,mobile,log,open,close,meta,shot,wait,body,aria,btn,txt,role,tap,key,put,choose,load,save};
 };
 try{await fn(session)}finally{await browser.close();serve.close()}
}
module.exports={out,fixture,aliases,vps,file,main};

