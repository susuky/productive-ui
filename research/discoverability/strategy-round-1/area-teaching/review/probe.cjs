const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),cp=require('node:child_process');
const {chromium}=require('/home/nvidia/ping/productive-ui/node_modules/playwright');
const data=JSON.parse(fs.readFileSync('comparison.json')), ctx=JSON.parse(fs.readFileSync('CONTEXT.json'));
const route=new URL(ctx.public_url).pathname;
const pause=(n=220)=>new Promise(r=>setTimeout(r,n));
function save(p,d){fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,typeof d==='string'?d:JSON.stringify(d,null,2))}
const list=[{alias:'original',site:'original'},...data.entries];
async function serve(site){
 let s=http.createServer((q,r)=>{
 let p=path.resolve(site,'.'+decodeURI(new URL(q.url,'http://localhost').pathname));if(!p.startsWith(path.resolve(site)+'/'))return r.writeHead(403).end();
 if(!fs.existsSync(p))return r.writeHead(404).end();
 if(fs.statSync(p).isDirectory()){if(!q.url.split('?')[0].endsWith('/'))return r.writeHead(302,{location:q.url.split('?')[0]+'/'}).end();p=path.join(p,'index.html')}
 if(!fs.existsSync(p))return r.writeHead(404).end();
 let t=({html:'text/html; charset=utf-8',js:'text/javascript',mjs:'text/javascript',css:'text/css',json:'application/json',mp4:'video/mp4',webm:'video/webm',woff2:'font/woff2',svg:'image/svg+xml',vtt:'text/vtt',srt:'application/x-subrip',md:'text/plain; charset=utf-8',png:'image/png',pdf:'application/pdf'})[p.split('.').pop()]||'application/octet-stream',n=fs.statSync(p).size;
 let [_,a,b]=q.headers.range?.match(/bytes=(\d+)-(\d*)/)||[]; let from=+a||0,to=b?+b:n-1;
 let h={'Content-Type':t,'Content-Length':to-from+1,'Accept-Ranges':'bytes'};if(a)h['Content-Range']='bytes '+from+'-'+to+'/'+n;
 r.writeHead(a?206:200,h);if(q.method==='HEAD'||!n)return r.end();fs.createReadStream(p,{start:from,end:to}).pipe(r)
 });
 await new Promise(r=>s.listen(0,'127.0.0.1',r));return {base:'http://127.0.0.1:'+s.address().port,s};
}
async function snap(p,d,name,screen=true){await p.evaluate(()=>document.fonts.ready);await pause(110);if(screen)await p.screenshot({path:d+'/'+name+'.png'});const state=await p.evaluate(()=>{let nodes=[...document.querySelectorAll('a,button,select,textarea,input,video,track,summary,[role=button],canvas,svg[role],[contenteditable=true]')];return {url:location.href,w:innerWidth,h:innerHeight,scroll:[scrollX,scrollY],size:[document.documentElement.scrollWidth,document.documentElement.scrollHeight],title:document.title,meta:[...document.querySelectorAll('meta[name],link[rel=canonical],script[type="application/ld+json"]')].map(x=>x.outerHTML),text:document.body.innerText,controls:nodes.map(e=>{let r=e.getBoundingClientRect();return [e.localName,e.id,e.getAttribute('aria-label')||e.title||'',(e.innerText||'').slice(0,100),e.getAttribute('href')||e.getAttribute('src')||e.getAttribute('type')||'',e.value||'',...[r.x,r.y,r.width,r.height].map(Math.round)]})}});save(d+'/'+name+'.json',state);return state}
async function run(folder,test,filter=()=>true){const b=await chromium.launch({headless:true,args:['--no-sandbox']});try{for(let {alias,site} of list){if(!filter(alias,0))continue;let {base,s}=await serve(site);try{for(let [width,height] of data.viewports){if(!filter(alias,width))continue;let options={viewport:{width,height},hasTouch:width<500,isMobile:width<500,acceptDownloads:true,locale:'en-US',deviceScaleFactor:1};let c=await b.newContext(options),p=await c.newPage(),d='review/'+folder+'/'+alias+'/'+width,steps=[],errors=[];fs.mkdirSync(d,{recursive:true});
 p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url()])});p.on('dialog',async x=>{steps.push(['dialog',x.message()]);await x.accept()});p.setDefaultTimeout(3000);
 try{await p.goto(base+route);await pause();await test({b,c,p,d,steps,errors,alias,site,base,width,height,options});console.log(alias,width,'ok')}
 catch(e){errors.push(e.stack);console.log(alias,width,'error',e.message.slice(0,240));await snap(p,d,'exception').catch(()=>{})}
 finally{save(d+'/run.json',{time:new Date(),steps,errors});await c.close()}
 }}finally{s.closeAllConnections();s.close()}}}finally{await b.close()}}
async function hit(p,locator){if(await p.evaluate(()=>navigator.maxTouchPoints))await locator.tap();else await locator.click();await pause(120)}
async function getfile(p,d,locator,key){let [download]=await Promise.all([p.waitForEvent('download',{timeout:4000}),hit(p,locator)]);let f=d+'/'+key+'-'+download.suggestedFilename();await download.saveAs(f);return f}
module.exports={fs,path,cp,run,snap,save,hit,getfile,pause,list,ctx,route,serve,chromium,data};
if(require.main===module)run('entry',async ({p,d,steps,alias,width})=>{let a=await snap(p,d,'home');if(width===1440)console.log(alias,a.text.slice(0,1800),JSON.stringify(a.controls.filter(x=>x[8]>0).map(x=>x.slice(0,5)).slice(0,48)))});

