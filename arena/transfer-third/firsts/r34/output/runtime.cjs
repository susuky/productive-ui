const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const launch={executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--no-sandbox','--disable-gpu']};
function serve() {
  const s=http.createServer((req,res)=>{
    const file=path.basename(new URL(req.url,'http://localhost').pathname)+'';
    const asset=(req.url.split('?')[0].endsWith('/')?'index.html':file);
    if(!fs.readdirSync('site').includes(asset)){res.writeHead(404);res.end();return;}
    const mime={css:'text/css',svg:'image/svg+xml',js:'text/javascript',html:'text/html'}[asset.split('.').pop()];
    res.setHeader('Content-Type',mime+';charset=utf-8');
    res.end(fs.readFileSync('site/'+asset));
  });
  return new Promise(r=>s.listen(0,'127.0.0.1',()=>r({s,url:'http://127.0.0.1:'+s.address().port+'/demo/weekend/'})));
}
async function run(fn) {
  const {s,url}=await serve();
  let browser;
  try {browser=await chromium.launch(launch);await fn(browser,url,s);}
  catch(e){console.error(e.stack);process.exitCode=1}
  finally {await browser?.close(); s.close();}
}
const ids=['chicken-rice','egg-rice','mushroom-omelet','tofu-soup'];
const paths=ids.map(x=>'input/samples/'+x+'.json');
module.exports={launch,serve,run,ids,paths,fs};
