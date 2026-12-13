const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs');
const sample=JSON.parse(fs.readFileSync('input/samples/evening.json','utf8')),KEY=sample.format;
module.exports=async run=>{
 const server=http.createServer((req,res)=>{
   const name=req.url.slice(1).replace(/\/$/,'/index.html');
   if(!/^(?:input\/app|site)\/[\w.]+$/.test(name)||!fs.existsSync(name)){res.writeHead(404).end();return}
   res.setHeader('Content-Type',({'js':'text/javascript','css':'text/css','html':'text/html','json':'application/json','svg':'image/svg+xml'})[name.split('.').pop()]+'; charset=utf-8');
   res.end(fs.readFileSync(name));
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const url='http://127.0.0.1:'+server.address().port;
 let browser;
 try{
  browser=await chromium.launch({headless:true});
  const create=async(width=390,height=844,folder='/site/')=>{
    const ctx=await browser.newContext({viewport:{width,height},hasTouch:width<=500,locale:'zh-TW',acceptDownloads:true});
    const page=await ctx.newPage();
    page.setDefaultTimeout(2500);
    page.on('pageerror',e=>console.error(e.message));
    await page.goto(url+folder);
    return page;
  };
  const shot=(p,name,fullPage=false)=>p.screenshot({path:'output/'+name+'.png',fullPage});
  const get=p=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),KEY);
  await run({browser,url,create,shot,sample,KEY,get});
 }finally{await browser?.close();server.closeAllConnections();server.close()}
};
