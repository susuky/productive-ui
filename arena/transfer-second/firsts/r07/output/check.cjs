const http=require('node:http'), fs=require('node:fs'), {chromium}=require('playwright');
const server=http.createServer((req,res)=>{
  const file=req.url.replace(/^\/club\/2027\//,'')||'index.html';
  if(!/^[a-z.0-9]+$/i.test(file)||!fs.existsSync('site/'+file))return res.writeHead(404).end();
  res.setHeader('Content-Type',({html:'text/html',css:'text/css',js:'text/javascript',svg:'image/svg+xml'})[file.split('.').pop()]||'text/plain');
  fs.createReadStream('site/'+file).pipe(res);
});
server.listen(0,'127.0.0.1',async()=>{
 const browser=await chromium.launch({args:['--disable-gpu','--no-sandbox']});
 try{
 const url='http://127.0.0.1:'+server.address().port+'/club/2027/';
 const p=await browser.newPage({viewport:{width:1360,height:860}});
 const errors=[];
 p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});
 p.setDefaultTimeout(2500);
 await p.goto(url);
 if(process.argv[2]){await require('./'+process.argv[2])(browser,p,url,errors);return}
 await p.screenshot({path:'output/desk.png',fullPage:true});
 await p.pdf({path:'output/sheets.pdf',format:'A4'});
 await p.setViewportSize({width:390,height:844});
 await p.screenshot({path:'output/phone.png',fullPage:true});
 await p.locator('[data-entry="E50-S007"] .more').click();
 await p.screenshot({path:'output/edit.png'});
 console.log('errors',errors);
 }catch(error){console.error(error);process.exitCode=1}
 finally{await browser.close();server.close()}
});
