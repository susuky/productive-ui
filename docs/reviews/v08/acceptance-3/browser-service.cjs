const fs=require('fs');const path=require('path');const http=require('http');const {chromium}=require('playwright');
const out=__dirname;fs.mkdirSync(out+'/evidence',{recursive:true});
(async()=>{global.browser=await chromium.launch({headless:true});global.pages={};global.contexts={};global.out=out;global.fs=fs;
const server=http.createServer(async(req,res)=>{let body='';for await(const chunk of req)body+=chunk;try{const value=await(new Function('return (async()=>{'+body+'})()'))();res.end(JSON.stringify({ok:true,value}));}catch(e){res.end(JSON.stringify({ok:false,error:e.stack}));}});
server.listen(0,'127.0.0.1',()=>{fs.writeFileSync(out+'/browser-port.txt',String(server.address().port));console.log('Owned acceptance browser ready on '+server.address().port);});
process.on('SIGTERM',async()=>{await browser.close();server.close();process.exit(0);});})();