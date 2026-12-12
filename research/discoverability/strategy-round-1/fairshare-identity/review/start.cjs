const path=require('node:path'),fs=require('node:fs'),http=require('node:http'),{once}=require('node:events');
const {chromium}=require(process.env.PUI_MODULES?path.join(process.env.PUI_MODULES,'playwright'):'playwright');
const base=path.resolve(process.env.CASE_DIR||path.join(__dirname,'..'));
const cmp=JSON.parse(fs.readFileSync(path.join(base,'comparison.json'),'utf8'));
const targets=[{alias:'original',site:'original'},...cmp.entries];
const entry='/productive-ui/apps/fairshare/';
async function host(t,action){
  const root=path.resolve(base,t.site);
  const server=http.createServer((req,res)=>{
    const u=new URL(req.url,'http://localhost'), f=path.resolve(root,'.'+decodeURIComponent(u.pathname)+(u.pathname.endsWith('/')?'index.html':''));
    if(!f.startsWith(root+'/')||!fs.existsSync(f)||fs.statSync(f).isDirectory())return res.writeHead(404).end('missing');
    const type=({'.css':'text/css','.json':'application/json','.html':'text/html','.js':'text/javascript','.csv':'text/csv','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2','.md':'text/plain'})[path.extname(f)]||'text/plain';
    res.setHeader('Content-Type',type+(/^(text|application)/.test(type)?'; charset=UTF-8':''));
    fs.createReadStream(f).pipe(res);
  });
  server.listen(0,'127.0.0.1');await once(server,'listening');
  const url='http://127.0.0.1:'+server.address().port+entry;
  let browser;
  try { browser=await chromium.launch({headless:true});await action(browser,url); }
  finally { if(browser)await browser.close();server.close(); }
}
function printJSON(file,data){fs.writeFileSync(file,JSON.stringify(data,null,2)+'\n');}
async function context(browser,width,height){return browser.newContext({viewport:{width,height},locale:'en-US',timezoneId:'UTC',acceptDownloads:true,hasTouch:width<500,isMobile:width<500,deviceScaleFactor:1});}
module.exports={base,targets,host,context,printJSON,cmp,entry};
