const {chromium}=require("playwright"),cp=require("node:child_process"),fs=require('fs');
const server=cp.spawn("python3",["-m","http.server","0","--bind","127.0.0.1","--directory","site"],{env:{...process.env,PYTHONUNBUFFERED:'1'}});
server.stdout.once("data",async data=>{
const url='http://127.0.0.1:'+String(data).match(/port (\d+)/)[1]+'/';
let browser;
try{
browser=await chromium.launch({channel:"chrome",headless:true,args:['--disable-gpu','--no-sandbox']});
let page=await browser.newPage({viewport:{width:1440,height:900}});page.setDefaultTimeout(3000);
page.on("pageerror", e=>console.log('ERROR',e.message)); page.on("console",m=>{if(m.type()==='error')console.log('console',m.text())});
await page.goto(url);
const dot=fs.readFileSync('input/exhibit.dot','utf8');
await (new Function("return (async (page,browser,url,dot,fs)=>{"+fs.readFileSync('output/'+process.argv[2],'utf8')+"})"))()(page,browser,url,dot,fs);
}catch(err){console.error(err);process.exitCode=1}finally{if(browser)await browser.close();server.kill()}
});
