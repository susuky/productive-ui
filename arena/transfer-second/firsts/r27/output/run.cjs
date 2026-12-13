const {chromium} = require('playwright');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const assert = require('node:assert/strict');
const httpTypes = {'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json'};
module.exports = async function run(fn,dir='site'){
 const server = http.createServer((req,res)=>{
  let file = req.url.split('/').pop() || 'index.html';
  if (!['index.html','style.css','sample.json','app.js'].includes(file)){res.writeHead(404).end();return}
  res.writeHead(200,{'Content-Type':httpTypes[path.extname(file)]+';charset=utf-8'});
  res.end(fs.readFileSync(dir+'/'+file));
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 let browser;
 try {
  browser = await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--disable-gpu']});
  await fn(browser,'http://127.0.0.1:'+server.address().port+'/deep/editor/',assert);
 } finally {if(browser) await browser.close();server.close()}
}
