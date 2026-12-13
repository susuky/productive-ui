const http=require('node:http'),fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require("playwright");
module.exports=async fn=>{
  const server=http.createServer((req,res)=>{
    const path="site/"+(req.url.split("/").slice(3).join("/")||"index.html");
    if(!fs.existsSync(path)||path.includes("..")){res.writeHead(404);res.end();return}
    res.setHeader("content-type",({"css":"text/css","js":"text/javascript","html":"text/html","csv":"text/csv"}[path.split('.').at(-1)]||"text/plain")+"; charset=utf-8");
    res.end(fs.readFileSync(path));
  });
  let browser;
  try{
    await new Promise(r=>server.listen(0,"127.0.0.1",r));
    const url="http://127.0.0.1:"+server.address().port+"/local/calibration/";
    browser=await chromium.launch({headless:true,args:["--disable-gpu"]});
    const errors=[];
    async function open(){
      const page=await browser.newPage({viewport:{width:1440,height:900},locale:"zh-TW"});
      page.setDefaultTimeout(3500);
      page.on("pageerror",e=>{console.error(e);errors.push(String(e))});
      page.on("console",m=>{if(m.type()==="error"){console.error(m.text());errors.push(m.text())}});
      await page.route("**/*",route=>{if(route.request().url().startsWith(url))return route.continue();errors.push(route.request().url());return route.abort()});
      await page.goto(url);
      return page;
    }
    await fn(await open(),open);
    assert.deepEqual(errors,[]);
    console.log("No runtime errors or external requests.");
  }catch(e){console.error(e);process.exitCode=1}
  finally{await browser?.close();server.close()}
}
if(require.main===module) module.exports(async page=>{
 console.log(await page.locator("body").innerText());
 for(const [width,height] of [[1440,900],[1280,720],[1024,768],[390,844],[320,620]]){
   await page.setViewportSize({width,height});await page.waitForTimeout(130);
   console.log(width,await page.evaluate(()=>[document.body.scrollWidth,document.body.scrollHeight,...Array.from(document.querySelectorAll(".scroll"),n=>[n.clientWidth,n.scrollWidth,n.clientHeight,n.scrollHeight])]));
   await page.screenshot({path:"output/size-"+width+".png",fullPage:true});
 }
});