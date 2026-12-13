const fs=require('node:fs'),http=require('node:http'),{chromium}=require('playwright'),assert=require('node:assert/strict');
const dir=process.argv[2]||'site';
const server=http.createServer((req,res)=>{
 const file=req.url.split('/').pop()||'index.html';
 if(!['index.html','style.css','app.js','sample.json'].includes(file)){res.writeHead(404).end();return}
 res.setHeader('content-type',{'html':'text/html','css':'text/css','js':'text/javascript','json':'application/json'}[file.split('.').pop()]);res.end(fs.readFileSync(dir+'/'+file));
});
server.listen(0,'127.0.0.1',async()=>{
 let browser;
 try{
 const url='http://127.0.0.1:'+server.address().port+'/nested/path/';
 browser=await chromium.launch({args:['--disable-gpu']});
 const errors=[];
 async function open(width,height,phone){
  const p=await browser.newPage({viewport:{width,height},isMobile:!!phone,hasTouch:!!phone,deviceScaleFactor:1});
  p.setDefaultTimeout(3000);p.on('pageerror',e=>errors.push(e.message));await p.goto(url);await p.waitForSelector('#list button',{state:'attached'});return p;
 }
 if(process.argv[3]) await require('./'+process.argv[3])({assert,browser,open,errors,fs,url});
 else for(const [w,h,phone] of [[390,844,true],[1440,900,false]]){
  const p=await open(w,h,phone);
  await p.screenshot({path:'output/'+dir+w+'.png'});
  console.log(w,await p.evaluate(()=>[document.body.scrollHeight,document.body.scrollWidth,document.querySelector('#text').getBoundingClientRect().top]));
 }
 assert.deepEqual(errors,[]);
 }catch(e){console.error(e);process.exitCode=1}finally{await browser?.close();server.close()}
});
