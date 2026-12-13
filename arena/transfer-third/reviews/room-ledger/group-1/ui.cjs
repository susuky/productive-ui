const {chromium}=require('playwright'),{pathToFileURL}=require('url'),path=require('path'),fs=require('fs');
const root=path.resolve(__dirname,'../..'),fixture=root+'/original/samples/evening-shift.json',seed=JSON.parse(fs.readFileSync(fixture)),note='補杯子，剩 3 個\n窗邊 🌿',order=['V15','V26','V12','V34'],sizes=require(root+'/review.json').viewports
const write=(file,obj)=>fs.writeFileSync(file,JSON.stringify(obj,null,2)+'\n');
const record=(file,obj)=>fs.appendFileSync(file,JSON.stringify({at:new Date().toISOString(),...obj})+'\n')
async function boot(run){let browser=await chromium.launch({headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu']});try{await run(browser)}finally{await browser.close()}}
async function open(browser,id,[width,height],onload){
 let context=await browser.newContext({viewport:{width,height},hasTouch:width!==1440,isMobile:width!==1440,locale:'zh-TW',offline:true,acceptDownloads:true}),p=await context.newPage();
 p.setDefaultTimeout(2500);p.phone=width!==1440;p.id=id;p.size=width+'x'+height;p.on('dialog',async dialog=>{record('dialogs.jsonl',{id,size:p.size,stage:p.stage,message:dialog.message()});await dialog.accept()});p.on('pageerror',e=>record('page-errors.jsonl',{id,stage:p.stage,size:p.size,error:e.message}));
 if(onload)await onload(p);await p.goto(pathToFileURL(root+'/'+id+'/index.html').href);await settle(p);return p
}
async function settle(p){await p.evaluate(async()=>{await document.fonts.ready;await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))});await p.waitForTimeout(220)}
async function snap(p,dir,stage){fs.mkdirSync(dir,{recursive:true});let prefix=dir+'/'+p.id+'-'+p.size+'-'+stage;await settle(p);await p.screenshot({path:prefix+'.png'});let roles=await p.locator('body').ariaSnapshot(),text=await p.locator('body').innerText();write(prefix+'.json',{id:p.id,size:p.size,stage,time:new Date().toISOString(),roles,text});return prefix}
module.exports={boot,open,order,sizes,snap,settle,fixture,seed,write,record,note,root,fs,path}
