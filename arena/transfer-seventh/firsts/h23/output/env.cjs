const fs=require('fs'),http=require('http'),path=require('path'),{chromium}=require('playwright'),assert=require('assert/strict');
function run(test){
 const server=http.createServer((req,res)=>{
  const name=decodeURIComponent(req.url.split('?')[0]).replace(/^\/field\/studio\//,'')||'index.html';
  const file=path.resolve('site',name);
  if(!file.startsWith(path.resolve('site')+'/')||!fs.existsSync(file)){res.writeHead(404);return res.end()}
  const length=fs.statSync(file).size,type={js:'application/javascript',css:'text/css',json:'application/json',wav:'audio/wav',html:'text/html'}[name.split('.').pop()];
  const m=req.headers.range?.match(/bytes=(\d+)-(\d*)/),start=m?Number(m[1]):0,end=m&&m[2]?Number(m[2]):length-1;
  res.writeHead(m?206:200,{'content-type':type,'content-length':end-start+1,'accept-ranges':'bytes',...(m?{'content-range':'bytes '+start+'-'+end+'/'+length}:{})});fs.createReadStream(file,{start,end}).pipe(res)
 });
 server.listen(0,'127.0.0.1',async()=>{
 const root='http://127.0.0.1:'+server.address().port,base=root+'/field/studio/';let browser;
 try{browser=await chromium.launch({args:['--disable-gpu']});
 async function open(width=1440,height=900,saved){
 const options={locale:'en-US',deviceScaleFactor:1,viewport:{width,height},isMobile:width<600,hasTouch:width<600};
 if(saved)options.storageState={cookies:[],origins:[{origin:root,localStorage:[{name:'field-notes:v1',value:JSON.stringify(saved)}]}]};
 const ctx=await browser.newContext(options);
 await ctx.route('**/*',r=>r.request().url().startsWith(root+'/')?r.continue():r.abort());const p=await ctx.newPage();p.setDefaultTimeout(3500);p.on('pageerror',e=>console.error('Page error',e));
 await p.goto(base);console.log('Viewport',await p.evaluate(()=>[innerWidth,innerHeight,navigator.maxTouchPoints,devicePixelRatio]));return p
 }
 await test({open,fs,assert,browser,base})
 }catch(e){console.error(e);process.exitCode=1}finally{await browser?.close();server.close()}
 });
}
module.exports=run
