const { chromium } = require('playwright');
const fs=require('node:fs'), path=require('node:path'), http=require('node:http');
const root=path.resolve(__dirname,'../..');
const out=path.resolve(process.env.REVIEW_OUT||__dirname);
function save(file,s){const dest=path.join(out,file);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,typeof s==='string'||Buffer.isBuffer(s)?s:JSON.stringify(s,null,2)+'\n')}
const {groups,viewports}=require(path.join(root,'comparison.json'));
const entries=groups.find(g=>g.group===3).entries;
const input=fs.readFileSync(path.join(root,'original/handout.md'),'utf8');
async function start(fn){
 const server=http.createServer((req,res)=>{
 const file=path.join(root,decodeURIComponent(new URL(req.url,'http://localhost').pathname));
 const type={'.js':'text/javascript','.css':'text/css','.html':'text/html','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.json':'application/json','.md':'text/plain'}[path.extname(file)];
 fs.readFile(file,(err,data)=>{res.writeHead(err?404:200,{'content-type':type||'application/octet-stream'});res.end(err?'':data)})});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const base='http://127.0.0.1:'+server.address().port+'/';
 let browser;
 try{browser=await chromium.launch({headless:true});
 const open=async(entry,[width,height],init)=>{
   const mobile=width<500;
   const ctx=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,hasTouch:mobile,isMobile:mobile,locale:'en-US',acceptDownloads:true});
   const p=await ctx.newPage();p.setDefaultTimeout(2800);
   if(init)await init(p);
   await p.goto(base+entry,{waitUntil:'load',timeout:15000});await p.evaluate(()=>document.fonts.ready); await p.waitForTimeout(230);
   return p;
 };
 await fn({open,entries,viewports,version:browser.version()})}
 finally{if(browser)await browser.close();server.closeAllConnections();server.close()}
}
const buttons=async p=>(await p.locator('body').ariaSnapshot()).split('\n').filter(s=>/button |link |textbox|menuitem|tab "|dialog |combobox|checkbox|heading "/.test(s)).map(s=>s.trim()).slice(0,70);
const shot=async(p,file)=>{await p.waitForTimeout(260);save(file,await p.screenshot({animations:'disabled',caret:'initial'}));return file};
module.exports={start,save,input,buttons,shot,root,out};
