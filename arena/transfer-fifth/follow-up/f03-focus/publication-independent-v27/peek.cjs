const fs=require('node:fs'),{chromium}=require('playwright'),srv=require('child_process').spawn('/usr/bin/python3',['-m','http.server','18942','--bind','127.0.0.1','-d','../../../docs'],{stdio:'ignore'}),log=console.log;
const local='http://127.0.0.1:18942/arena/',live='https://susuky.github.io/productive-ui/arena/',sizes=[[1440,900],[390,640],[320,480]],wait=n=>new Promise(r=>setTimeout(r,n)),write=(f,s)=>fs.writeFileSync(f,typeof s==='string'?s:JSON.stringify(s,null,2));
async function check(){
let b=await chromium.launch({headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'});
try{for(let source of ['local','live']){let base=source==='live'?live:local;
let ctx=async(i=0,script=true)=>await b.newContext({viewport:{width:sizes[i][0],height:sizes[i][1]},isMobile:i>0,hasTouch:i>0,javaScriptEnabled:script,locale:'en-US'});
let c=await ctx(),p=await c.newPage();p.setDefaultTimeout(6000);p.on('pageerror',e=>log(e));let res=await p.goto(base+'?view=results&run=sixth-g12',{waitUntil:'domcontentloaded',timeout:22000});await wait(650);log(source,res.status(),res.headers()['last-modified'],(await p.title()));let snap=await p.locator('body').ariaSnapshot();write('arena-'+source+'.txt',snap);await p.screenshot({path:'arena-'+source+'.png'});log(snap.slice(0,900),snap.slice(-950));await c.close();}}finally{await b.close()}}
check().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>srv.kill())
