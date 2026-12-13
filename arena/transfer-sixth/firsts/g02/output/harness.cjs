const fs=require('node:fs'),{createServer}=require('node:http'),{chromium}=require('playwright');
module.exports=async function run(exec){
const server=createServer((req,res)=>{
 const file=(req.url.split('/editor/')[1] || 'index.html').split('?')[0] || 'index.html';
 if(!/^[\w.-]+$/.test(file)||!fs.existsSync('site/'+file)){res.writeHead(404);return res.end();}
 res.setHeader('Content-type',{'html':'text/html','js':'text/javascript','css':'text/css','json':'application/json'}[file.split('.').at(-1)]||'text/plain');res.end(fs.readFileSync('site/'+file));
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));let browser;
try{
browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless:true,args:['--no-sandbox','--disable-gpu']});
const url='http://127.0.0.1:'+server.address().port+'/project/editor/';
async function open(width,height){
 const mobile=width<=480;
 const context=await browser.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1,locale:'en-US'});
 const page=await context.newPage();page.on('pageerror',e=>console.error('pageerror',e.message));page.setDefaultTimeout(3000);
 await page.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort());
 await page.goto(url);await page.waitForSelector('#list button');return page;
}
await exec(open,url,browser);
} catch(error){console.error(error);process.exitCode=1;}finally{if(browser)await browser.close();server.close();}
}
