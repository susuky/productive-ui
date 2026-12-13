const {chromium}=require('playwright'),fs=require('node:fs'),http=require('node:http');
module.exports=async fn=>{
 const server=http.createServer((req,res)=>{
 let path=new URL(req.url,'http://localhost').pathname.replace('/app/', 'site/');if(path==='site/')path+='index.html';
 if(!path.startsWith('site/'))return res.writeHead(404).end();
 fs.readFile(path,(err,data)=>err?res.writeHead(404).end():res.writeHead(200,{'Content-Type':({html:'text/html',js:'application/javascript',css:'text/css'})[path.split('.').pop()]||'text/plain'}).end(data))
 });await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const url='http://127.0.0.1:'+server.address().port+'/app/';
 let browser;try{browser=await chromium.launch({args:['--disable-gpu','--no-sandbox']});
 const page=async(width=1350,height=800)=>{const context=await browser.newContext({viewport:{width,height},hasTouch:width<600});const p=await context.newPage(); p.setDefaultTimeout(3500);p.on('pageerror',e=>console.log('PAGE ERROR',e.message));await p.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort());return p};
 await fn(page,url,fs.readFileSync('input/exhibit.dot','utf8'))
 }finally{await browser?.close();server.close()}
}
