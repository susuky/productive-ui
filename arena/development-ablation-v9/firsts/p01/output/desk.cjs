const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs');
const sizes=[[320,480],[390,640],[1440,900]];
async function run(test,base='site',screens=sizes){
 const server=http.createServer((req,res)=>{
  const name=req.url.replace(/^\/(?:stage\/)?/,'')||'index.html';
  if(!['index.html','desk.js','desk.css','show.json'].includes(name)){res.writeHead(404);res.end();return}
  res.setHeader('Content-Type',{'js':'text/javascript','html':'text/html','css':'text/css','json':'application/json'}[name.split('.')[1]]+'; charset=utf-8');
  res.end(fs.readFileSync(base+'/'+name))
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 let browser;
 try{
  browser=await chromium.launch({args:['--disable-gpu']});
  for(let [width,height] of screens){
   const touch=width<900,ctx=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,isMobile:touch,hasTouch:touch,locale:'en-US'});
   const p=await ctx.newPage(),url='http://127.0.0.1:'+server.address().port+(width===390?'/':'/stage/');
   p.setDefaultTimeout(3400);
   p.on('pageerror',e=>{console.error(e);process.exitCode=1});
   const shot=async n=>p.screenshot({path:'output/'+n+'-'+width+'.png'}),tap=async s=>touch?p.locator(s).tap():p.locator(s).press('Enter');
   await p.goto(url);await p.locator('#go:enabled').waitFor();
   console.log(new Date().toISOString(),width,url);
   await test({p,tap,shot,width,touch,url,ctx});
   await ctx.close();
  }
 }finally{if(browser)await browser.close();server.close()}
}
module.exports={run};
