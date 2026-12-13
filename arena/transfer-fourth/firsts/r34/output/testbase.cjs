const {chromium}=require('playwright'),fs=require('fs'),http=require('node:http');
const path=require('node:path');
module.exports = async (fn,root='site')=>{
  let browser;
  const mime={js:'application/javascript',html:'text/html',css:'text/css',svg:'image/svg+xml',png:'image/png',json:'application/json'};
  const server=http.createServer((req,res)=>{
    const rel=req.url.split('?')[0].replace(/^\/nested\/venue\//,'')||'index.html';
    if(!/^[\w./-]+$/.test(rel)||rel.startsWith('/')||rel.includes('..')){res.writeHead(404).end();return}
    fs.readFile(path.join(root,rel),(e,d)=>{if(e)res.writeHead(404).end();else res.writeHead(200,{'Content-Type':mime[rel.split('.').pop()]||'text/plain'}).end(d)})
  });
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  try{
    browser=await chromium.launch({headless:true});
    const url='http://127.0.0.1:'+server.address().port+'/nested/venue/';
    await fn(browser,url);
  }finally{if(browser)await browser.close();server.closeAllConnections();server.close()}
};
