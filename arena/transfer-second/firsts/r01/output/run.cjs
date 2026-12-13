const { chromium } = require('playwright');
const fs = require('node:fs');
const http = require('node:http');
const assert = require('node:assert/strict');
const sample = JSON.parse(fs.readFileSync('site/sample.json','utf8'));
const prefix = '/print/shop/labels/';
module.exports = async function run(check) {
  const server = http.createServer((req,res)=>{
    const file = req.url.slice(prefix.length) || 'index.html';
    if (!req.url.startsWith(prefix) || !['index.html','app.js','style.css','sample.json'].includes(file)) return res.writeHead(404).end();
    res.setHeader('Content-Type',{'js':'text/javascript','html':'text/html','css':'text/css','json':'application/json'}[file.split('.').pop()]+'; charset=utf-8');
    res.end(fs.readFileSync('site/'+file));
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  let browser;
  const errors=[];
  try {
    browser = await chromium.launch({args:['--no-sandbox','--disable-gpu']});
    const url = 'http://127.0.0.1:'+server.address().port+prefix;
    async function open(width=390,height=844) {
      const p = await browser.newPage({viewport:{width,height},hasTouch:width<721,isMobile:width<721});
      p.setDefaultTimeout(2500);
      p.on('pageerror',e=>errors.push(e.message));
      p.on('request',r=>{if(!r.url().startsWith(url) && !r.url().startsWith('blob:')) errors.push(r.url())});
      await p.goto(url);
      await p.waitForSelector('#paper [data-id]');
      return p;
    }
    await check({open,assert,sample,browser,fs});
    assert.deepEqual(errors,[]);
    console.log('PASS, no page errors or external requests');
  } finally {
    if(browser) await browser.close();
    server.close();
  }
};
