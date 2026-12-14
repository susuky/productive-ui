const fs=require('node:fs'), path=require('node:path'), http=require('node:http'), {execFileSync}=require('node:child_process'), {chromium}=require('playwright');
const root=process.cwd(),dir=__dirname,input=path.join(dir,'../input'),ref='360c0f1071505eea1b8053c1a2cec9c9a2c7c7fb',app='docs/apps/subtitle-studio/',link='/assess/nested/'+app;
const example='Tickets < $5; use File --> Open & type &lt;.\nKeep <i>this</i> as typed.';
const rec=[],cache=new Map();
function event(k,v){let entry={time:new Date().toISOString(),event:k,value:v};rec.push(entry);console.log(k,JSON.stringify(v))}
function save(name,value){fs.writeFileSync(path.join(dir,name),typeof value==='string'?value:JSON.stringify(value,null,2)+'\n')}
const server=http.createServer((req,res)=>{
 let filepath=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
 if((!filepath.startsWith(link)&&filepath!=='/assess/nested/docs/assets/fonts/manrope-latin.woff2')||filepath.includes('..'))return res.writeHead(404).end();
 let name=filepath.startsWith(link)?filepath.slice(link.length):'manrope-latin.woff2';
 if(!name)name='index.html';
 try{
 let body=cache.get(name);
 if(!body){body=execFileSync('git',['show',ref+':'+(name==='manrope-latin.woff2'?'docs/assets/fonts/':app)+name],{maxBuffer:50000000,stdio:['ignore','pipe','ignore']});cache.set(name,body)}
 let headers={'Content-Type':({woff2:'font/woff2',html:'text/html',css:'text/css',js:'text/javascript',mjs:'text/javascript',vtt:'text/vtt',webm:'video/webm',json:'application/json',svg:'image/svg+xml',png:'image/png'})[name.split('.').pop()]||'application/octet-stream','Accept-Ranges':'bytes','Cache-Control':'no-store'};
 let range=req.headers.range,code=200;
 if(range){const match=range.match(/^bytes=(\d+)-(\d*)$/);if(!match||+match[1]>=body.length)return res.writeHead(416,{'Content-Range':'bytes */'+body.length}).end();let a=+match[1],b=match[2]?Math.min(+match[2],body.length-1):body.length-1;headers['Content-Range']='bytes '+a+'-'+b+'/'+body.length;body=body.subarray(a,b+1);code=206}
 if(range||name.endsWith('webm'))event('mediaHttp',{filepath,range,status:code,contentRange:headers['Content-Range'],bytes:body.length});
 res.writeHead(code,{...headers,'Content-Length':body.length});res.end(req.method==='HEAD'?undefined:body)
 }catch(err){event('resourceError',filepath);res.writeHead(404).end()}
});
async function execute(label,run){
 let browser,origin,url;const ctxs=[];
 async function open(width=1440,height=900,file='index.html',existing){
  const mobile=width<=400;
  let context=existing||await browser.newContext({acceptDownloads:true,viewport:{width,height},locale:'en-US',hasTouch:mobile,isMobile:mobile,deviceScaleFactor:1,serviceWorkers:'block'});
  if(!existing){ctxs.push(context);await context.route('**/*',r=>{const link=r.request().url();if(link.startsWith(origin+'/')||link.startsWith('blob:')||link.startsWith('data:'))return r.continue();event('blocked',link);return r.abort()})}
  const p=await context.newPage();p.setDefaultTimeout(4000);
  p.on('pageerror',e=>event('pageError',String(e)));p.on('console',m=>{if(m.type()==='error')event('consoleError',m.text())});
  p.on('requestfailed',r=>event('requestFailed',{url:r.url(),reason:r.failure()?.errorText}));
  await p.goto(url+file,{waitUntil:'load',timeout:12000});
  event('viewport',await p.evaluate(()=>({url:location.href,inner:[innerWidth,innerHeight],visual:[visualViewport.width,visualViewport.height],dpr:devicePixelRatio,touch:navigator.maxTouchPoints,lang:navigator.language})));
  return p
 }
 try{
  await new Promise((resolve,reject)=>server.listen(0,'127.0.0.1',resolve).on('error',reject));origin='http://127.0.0.1:'+server.address().port;url=origin+link;
  browser=await chromium.launch({headless:true});event('run',{label,browser:browser.version(),ref,url});
  if(browser.version()!=='159.0.8154.6')throw Error('version');
  await run({open,url});
 }catch(e){event('failure',e.stack);process.exitCode=1}
 finally{for(const c of ctxs)await c.close().catch(e=>event('closeError',String(e)));if(browser)await browser.close();server.closeAllConnections();await new Promise(resolve=>server.close(resolve));event('closed',{server:!server.listening,browser:!browser?.isConnected()});save(label+'.json',rec)}
}
async function inspect(p,label){let info=await p.locator('body').ariaSnapshot();save(label+'.txt',info);console.log(info)}
async function shot(p,label){await p.screenshot({path:path.join(dir,label+'.png')})}
async function video(p){return p.locator('video:visible').evaluate(v=>({currentTime:v.currentTime,duration:v.duration,readyState:v.readyState,paused:v.paused,width:v.videoWidth,height:v.videoHeight,seekable:Array.from({length:v.seekable.length},(_,i)=>[v.seekable.start(i),v.seekable.end(i)])}))}
module.exports={execute,event,save,inspect,shot,video,dir,input,example,path,fs};
