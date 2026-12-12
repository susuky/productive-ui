const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path');
process.env.TMPDIR=__dirname+'/profile'; fs.mkdirSync(process.env.TMPDIR,{recursive:true});
const mount=__dirname+'/site/docs';
const srv=http.createServer((req,res)=>{
 let file=path.resolve(mount+'.'.slice(1),'.'+req.url.split('?')[0]+(req.url.endsWith('/')?'index.html':''));
 if(!file.startsWith(mount+'/') ||!fs.existsSync(file)){res.writeHead(404);res.end();return}
 const mime={'.html':'text/html;charset=utf-8','.js':'text/javascript;charset=utf-8','.json':'application/json','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2'};
 res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});fs.createReadStream(file).pipe(res)
});
const run=async cb=>{
 let browser; const errors=[];
 try{
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const url='http://127.0.0.1:'+srv.address().port+'/apps/mend/';
 browser=await chromium.launch({headless:true});
 const context=async(w=1440,h=900,mobile=false)=>{
 let ctx=await browser.newContext({viewport:{width:w,height:h},isMobile:mobile,hasTouch:mobile,locale:'en-GB',timezoneId:'Asia/Taipei'});ctx.setDefaultTimeout(2600);return ctx};
 const page=async(ctx)=>{
 let p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message)); await p.goto(url);await p.evaluate(()=>document.fonts.ready);return p};
 const ss=async(p,key)=>{await p.waitForTimeout(180);await p.screenshot({path:key+'.png',animations:'disabled'})};
 const tree=async(p,l=p.locator('body'))=>console.log(await l.ariaSnapshot());
 await cb({context,page,ss,tree,errors});
 }catch(e){console.error(e);process.exitCode=1}
 finally{if(errors.length) console.error('Browser errors',errors);await browser?.close();srv.close()}
}
module.exports=run
