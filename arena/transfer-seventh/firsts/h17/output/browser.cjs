const { chromium }=require('playwright');
const http=require('node:http'), fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../site');
const sample=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../input/session.json'),'utf8'));
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.wav':'audio/wav','.json':'application/json','.svg':'image/svg+xml'};
async function run(test){
 const server=http.createServer((req,res)=>{
   let file=path.resolve(root,decodeURIComponent(req.url.split('?')[0]).replace(/^\/h17\//,'')||'index.html');
   if(!file.startsWith(root+'/')||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return;}
   const bytes=fs.readFileSync(file);
   let start=0,end=bytes.length-1;
   if(req.headers.range){
      const [a,b]=req.headers.range.slice(6).split('-');start=Number(a); if(b)end=Number(b);
      res.statusCode=206;res.setHeader('Content-Range','bytes '+start+'-'+end+'/'+bytes.length);
   }
   res.setHeader('Content-Length',end-start+1);res.setHeader('Accept-Ranges','bytes');
   res.setHeader('Content-Type',types[path.extname(file)]);res.end(bytes.subarray(start,end+1));
 });
 let browser;
 try{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const origin='http://127.0.0.1:'+server.address().port, url=origin+'/h17/';
  browser=await chromium.launch({headless:true,args:['--disable-gpu']});
  async function page(width=1440,height=900,entry=""){
   const mobile=width<=390;
   const ctx=await browser.newContext({locale:'en-US',deviceScaleFactor:1,viewport:{width,height},hasTouch:mobile,isMobile:mobile,acceptDownloads:true});
   const p=await ctx.newPage();
   await p.route('**/*',route=>route.request().url().startsWith(origin+'/')?route.continue():route.abort());
   p.on('pageerror',e=>console.log('PAGE ERROR',e.message)); p.setDefaultTimeout(4000);
   await p.goto(url+entry);await p.locator('article').first().waitFor();
   console.log('Actual viewport',await p.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth,navigator.maxTouchPoints,navigator.language,devicePixelRatio]));
   return p;
  }
  async function fileDownload(p,id,file){
    const [dl]=await Promise.all([p.waitForEvent('download'),p.locator(id).click()]);
    let dest=path.resolve(__dirname,file);
    await dl.saveAs(dest); return fs.readFileSync(dest,'utf8');
  }
  const state=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('field-notes:v1')));
  await test({page,url,assert,fileDownload,sample,state,screen:(p,name)=>p.screenshot({path:path.resolve(__dirname,name+'.png'),animations:'disabled'})});
 }finally{if(browser)await browser.close();server.closeAllConnections();server.close();}
}
module.exports=cb=>run(cb).catch(e=>{console.error(e);process.exitCode=1});
