const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const browser=()=>chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu']});
module.exports=async function(main){
const server=http.createServer((req,res)=>{
 const name=req.url.split('?')[0].split('/').pop()||'index.html';
 const types={'index.html':'text/html','style.css':'text/css','app.js':'text/javascript'};
 if(!Object.hasOwn(types,name)){res.writeHead(404);res.end('');return;}
 res.setHeader('Content-Type',types[name]+'; charset=utf-8');res.end(fs.readFileSync('site/'+name));
});
await new Promise(done=>server.listen(0,'127.0.0.1',done));
const url='http://127.0.0.1:'+server.address().port+'/nested/test/';
let b;
try{
 b=await browser();
 await main(b,url);
}finally{if(b)await b.close();server.close();}
};
