const fs=require('node:fs'), path=require('node:path'), http=require('node:http'), {chromium}=require('playwright'), assert=require('node:assert/strict');
const D=__dirname, inputFile=path.join(D,'sample.json'), fixture=path.join(D,'stillwork-workspace.json');
const server=http.createServer((req,res)=>{
 let p=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/productive-ui\//,'');
 const file=path.resolve('docs', p+(p.endsWith('/')?'index.html':''));
 if(!file.startsWith(path.resolve('docs')+'/')||!fs.existsSync(file)){res.writeHead(404);res.end();return}
 res.setHeader('Content-Type',({'.js':'application/javascript','.css':'text/css','.html':'text/html','.json':'application/json','.jpg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml','.webp':'image/webp','.woff2':'font/woff2'})[path.extname(file)]||'application/octet-stream');
 fs.createReadStream(file).pipe(res);
});
async function run(fn,widths=[1440,390,320]){
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const base='http://127.0.0.1:'+server.address().port+'/productive-ui/';
const browser=await chromium.launch({headless:true,executablePath:'/usr/bin/google-chrome',args:['--disable-dev-shm-usage']});
console.log(await browser.version(),base);
try{for(const w of widths){
const context=await browser.newContext({viewport:{width:w,height:w===1440?900:w===390?844:568},hasTouch:w<500,isMobile:w<500,acceptDownloads:true});
const page=await context.newPage(); page.setDefaultTimeout(4000);
page.on('pageerror',e=>console.error('PAGE ERROR',e.message));
page.on('dialog',async d=>{console.log('Dialog',d.message());await d.accept()});
const snap=async(name,fullPage=false)=>{
 await page.waitForTimeout(150);
 const prefix=path.join(D,w+'-'+name);
 await page.screenshot({path:prefix+'.png',fullPage,animations:'disabled'});
 const data=await page.evaluate(()=>({url:location.href,w:innerWidth,docWidth:document.documentElement.scrollWidth,h:innerHeight,scroll:scrollY,text:document.body.innerText,focus:document.activeElement?.outerHTML.slice(0,180),inputs:[...document.querySelectorAll('input,textarea')].filter(el=>el.type!=='file'&&el.offsetWidth).map(el=>[el.id,el.value])}));
 data.aria=await page.locator('body').ariaSnapshot();
 fs.writeFileSync(prefix+'.json',JSON.stringify(data,null,2));
 if(data.docWidth>data.w)console.error('OVERFLOW',w,name,data.docWidth);
 return data;
};
const press=async sel=>{const loc=typeof sel==='string'?page.locator(sel):sel;await (w<500?loc.tap():loc.click())};
const download=async(sel,saveAs)=>{const [d]=await Promise.all([page.waitForEvent('download'),press(sel)]);const filename=path.join(D,w+'-'+saveAs);await d.saveAs(filename);console.log('Downloaded',d.suggestedFilename(),filename);return filename};
const upload=async(sel,file)=>{const [ch]=await Promise.all([page.waitForEvent('filechooser'),press(sel)]);await ch.setFiles(file); await page.waitForTimeout(220)};
try{await fn({page,base,w,context,snap,press,download,upload})}catch(e){console.error(w,e);const s=await snap('error'); console.error(s.text.slice(0,1800));process.exitCode=1}
finally{await context.close()}
}} finally {await browser.close();server.close()}
}
module.exports={run,fs,path,D,inputFile,fixture,assert};
