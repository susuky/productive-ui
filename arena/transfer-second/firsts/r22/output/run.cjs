const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const assert = require('node:assert/strict');
const urlpath = '/work/studio/paper/';
const server=http.createServer((req,res)=>{
  let name=req.url.slice(urlpath.length) || 'index.html';
  if(!req.url.startsWith(urlpath)||!['index.html','style.css','app.js','sample.json'].includes(name)) return res.writeHead(404).end();
  res.writeHead(200,{'Content-Type':{html:'text/html',css:'text/css',js:'text/javascript',json:'application/json'}[name.split('.').pop()]+'; charset=UTF-8'});
  res.end(fs.readFileSync(path.join('site',name)));
});
const errors=[];
async function run(task) {
  let browser;
  try {
    await new Promise(r=>server.listen(0,'127.0.0.1',r));
    const url='http://127.0.0.1:'+server.address().port+urlpath;
    browser=await chromium.launch({headless:true,args:['--disable-gpu']});
    const build=async(w,h,mobile=w<=700)=>{
      const page=await browser.newPage({viewport:{width:w,height:h},isMobile:mobile,hasTouch:mobile});
      page.setDefaultTimeout(3000);
      page.on('pageerror',e=>errors.push(e.message));
      page.on('requestfailed',req=>errors.push(req.url()));
      await page.goto(url);
      await page.waitForSelector('#paper [data-id]');
      return page;
    };
    await task(build,url);
    assert.deepEqual(errors,[]);
  } catch(e){console.error(e);process.exitCode=1}
  finally {if (browser) await browser.close();server.close()}
}
module.exports={run,assert,fs};
