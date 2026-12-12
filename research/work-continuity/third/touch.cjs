const {chromium}=require('playwright'), fs=require('fs'), path=require('path'), http=require('http'), assert=require('assert/strict');
process.chdir(path.resolve(__dirname,"../../.."));
const read=f=>JSON.parse(fs.readFileSync(f,'utf8')), expected=read('scripts/fixtures/stillwork-workspace.json'), ticket=expected.workspace.tickets.find(t=>t.id===1041);
const server=http.createServer((req,res)=>{
 const pathname=new URL(req.url,'http://localhost').pathname;
 const file=path.join('docs',pathname,pathname.endsWith('/')?'index.html':'');
 fs.readFile(file,(err,bytes)=>{
   if(err){res.writeHead(404).end();return}
   res.writeHead(200,{'Content-Type':({'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2','.png':'image/png','.jpg':'image/jpeg'})[path.extname(file)]||'application/octet-stream'});res.end(bytes);
 })
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true});
try{
 const p=await browser.newPage({viewport:{width:320,height:568},isMobile:true,hasTouch:true,acceptDownloads:true});
 await p.goto(base+'/work/');await p.locator('#project-search').fill('Stillwork');await p.locator('#stillwork summary').tap();
 const sample=p.getByRole('link',{name:'Sample for Stillwork'});await sample.waitFor();
 async function position(scene){
   await p.screenshot({path:path.join(__dirname,'320-touch-'+scene+'.png')});
   return sample.evaluate(e=>({scrollY,innerHeight,scrollHeight:document.documentElement.scrollHeight,top:e.getBoundingClientRect().top,bottom:e.getBoundingClientRect().bottom}));
 }
 const before=await position('open');
 const cdp=await p.context().newCDPSession(p);
 for (const [type,y] of [['touchStart',410],['touchMove',380],['touchMove',330],['touchMove',260],['touchMove',210],['touchEnd',0]]){
    await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:y?[{x:90,y}]:[]});await p.waitForTimeout(60);
 }
 await p.waitForTimeout(250);const after=await position('swipe');
 const [d]=await Promise.all([p.waitForEvent('download'),sample.tap()]);const file=path.join(__dirname,'320-touch-sample.json');await d.saveAs(file);assert.deepEqual(read(file),expected);
 const result={before,after,sampleMatches:true};console.log(result);fs.writeFileSync(path.join(__dirname,'touch.json'),JSON.stringify(result,null,2));
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
