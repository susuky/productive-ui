const {chromium}=require('playwright'),path=require('node:path'),http=require('node:http'),fs=require('node:fs');
const root=path.resolve('app/dist/editor');
const server=http.createServer((req,res)=>{
 const file=path.join(root,decodeURIComponent(req.url.split('?')[0]));
 if(!file.startsWith(root+'/')||!fs.existsSync(file)||fs.statSync(file).isDirectory()){res.writeHead(404);res.end();return}
 res.setHeader('Content-Type',({'.html':'text/html','.js':'application/javascript','.css':'text/css','.svg':'image/svg+xml','.json':'application/json','.png':'image/png'})[path.extname(file)]||'application/octet-stream');
 fs.createReadStream(file).pipe(res)
});
const run=async (work, sizes=[[1280,800],[320,480],[390,640]])=>{
 const browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu']});
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 try{ for(const [width,height] of sizes) {
 const context=await browser.newContext({viewport:{width,height},hasTouch:width<700,isMobile:width<700,acceptDownloads:true});
 const page=await context.newPage();
 page.setDefaultTimeout(2600);
 page.on('pageerror',e=>console.log('pageerror',e.message));
 page.on('console',m=>{if(m.type()==='error') console.log('console',m.text().slice(0,260))});
 await page.addInitScript(()=>{delete window.showOpenFilePicker;delete window.showSaveFilePicker});
 const url='http://127.0.0.1:'+server.address().port+'/index.html';
 await page.goto(url); await page.waitForSelector('#svgcontent',{state:'attached'});await page.waitForTimeout(350)
 const grab=(name)=>page.screenshot({path:'output/'+name+'-'+width+'.png'});
 const tap=async (s)=>{let t=typeof s==='string'?page.locator(s):s;await t[width<700?'tap':'click']()}
 await work({page,width,height,grab,tap,context,url,browser});
 await context.close()
 }}finally{await browser.close();server.closeAllConnections();server.close()}
};
module.exports=run
