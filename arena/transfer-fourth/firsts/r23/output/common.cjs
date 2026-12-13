const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const http=require('node:http');
const sample=JSON.parse(fs.readFileSync('input/samples/evening.json'));
const key='checkin-desk/v1';
async function run(test) {
  const server=http.createServer((req,res)=>{
    const parts=/^\/(event\/desk|original)\/(index\.html|app\.(css|js)|sample\.json)?$/.exec(req.url);
    if(!parts){res.writeHead(404).end();return;}
    const dir=parts[1]==='original'?'input/app/':'site/';
    const file=parts[2] || 'index.html';
    const types={html:'text/html',css:'text/css',js:'text/javascript',json:'application/json'};
    res.setHeader('content-type',types[file.split('.').pop()]+'; charset=utf-8');
    res.end(fs.readFileSync(dir+file));
  });
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const host='http://127.0.0.1:'+server.address().port;
  let browser;
  try {
    browser=await chromium.launch({headless:true});
    const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
    page.setDefaultTimeout(4000);
    const errors=[];
    page.on('pageerror',err=>{console.error(err.message);errors.push(err.message)});
    page.on('request',r=>{if(!r.url().startsWith(host))errors.push('offsite '+r.url())});
    const site=host+'/event/desk/',original=host+'/original/';
    await page.goto(site);
    await test(page,site,original,browser);
    assert.deepEqual(errors,[]);
    console.log('No uncaught JS errors or offsite resources.');
  } finally {
    if(browser) await browser.close();
    server.closeAllConnections();
    server.close();
  }
}
module.exports={run,key,sample,assert,fs};

