const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),assert=require('assert/strict');
const viewports=[[1440,900],[390,640],[320,480]];
async function test(fn){
 const server=http.createServer((req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname.slice(1).replace(/^project\//,'').replace(/\/$/,'/index.html');
  if(!/^(site|output|input\/product)\/[\w.-]+$/.test(path)||!fs.existsSync(path)){res.writeHead(404);res.end();return}
  const data=fs.readFileSync(path),mime={css:'text/css',html:'text/html',js:'text/javascript',json:'application/json',wav:'audio/wav'}[path.split('.').pop()];
  res.setHeader('Content-Type',mime);res.setHeader('Accept-Ranges','bytes');
  let start=0,end=data.length-1;
  if(req.headers.range){const parts=req.headers.range.match(/bytes=(\d+)-(\d*)/);start=+parts[1];end=+parts[2]||end;res.statusCode=206;res.setHeader('Content-Range','bytes '+start+'-'+end+'/'+data.length)}
  res.setHeader('Content-Length',end-start+1);res.end(data.subarray(start,end+1))
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+server.address().port+'/project/';
 let browser;
 const errors=[];
 try{
 browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu','--no-sandbox']});
 const pageFor=async([width,height],dir='site/')=>{
  const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,locale:'en-US',isMobile:width<500,hasTouch:width<500});
  const page=await context.newPage();page.setDefaultTimeout(3500);page.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});
  await page.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  await page.goto(base+dir);
  if(dir.endsWith('/'))await page.waitForSelector('article');
  return page
 };
 await fn({pageFor,browser,viewports,base,fs,assert,errors});assert.deepEqual(errors,[])
 }catch(e){console.error(e);process.exitCode=1}
 finally{await browser?.close();server.close()}
}
module.exports=test;
