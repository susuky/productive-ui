const fs=require('node:fs'),{chromium}=require('playwright'),srv=require('child_process').spawn('/usr/bin/python3',['-m','http.server','18942','--bind','127.0.0.1','-d','../../../docs'],{stdio:'ignore'}),log=console.log;
const local='http://127.0.0.1:18942/arena/',live='https://susuky.github.io/productive-ui/arena/',sizes=[[1440,900],[390,640],[320,480]],wait=n=>new Promise(r=>setTimeout(r,n)),write=(f,s)=>fs.writeFileSync(f,typeof s==='string'?s:JSON.stringify(s,null,2));
async function check(){
let b=await chromium.launch({headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'});
try{for(let source of ['local','live']){let base=source==='live'?live:local;
let ctx=async(i=0,script=true)=>await b.newContext({viewport:{width:sizes[i][0],height:sizes[i][1]},isMobile:i>0,hasTouch:i>0,javaScriptEnabled:script,locale:'en-US'});
if(source==='live')continue;
for(let [name,script] of [['results',true],['run',true],['review',true],['static',false]]){
let c=await ctx(0,script),p=await c.newPage();await p.goto(base+'?view=results&run=sixth-g12',{waitUntil:'domcontentloaded'});await wait(200);
if(['run','review'].includes(name)){await p.getByRole('button',{name:name==='run'?'Run':'Blind review',exact:true}).click();await wait(240)}
let dom=await p.evaluate(()=>{let $=s=>Array.from(document.querySelectorAll(s)).filter(x=>x.offsetWidth&&x.offsetHeight);return {href:location.href,controls:$('input,select,button,details summary').map(l=>[l.tagName,l.id,l.className,l.tagName==='SELECT'?l.value+' '+[...l.options].filter(o=>o.value.includes('sixth')||/heat|label|graph/i.test(o.innerText)).map(o=>o.value):l.textContent.trim().slice(0,52)]).filter((x,i)=>i<20||i>1000&&i<1002||/sixth/.test(x[1])).slice(0,40),links:$('a[href]').map(l=>[l.textContent.trim().slice(0,36),l.getAttribute('href')]).filter(x=>/sixth|task-(label|heat|graph)|transfer-second/.test(x[1])&&(!/\.json|g[0-9]+/.test(x[1])||/g12/.test(x[1]))).slice(-24),imgs:$('img').map(i=>[i.alt,i.getAttribute('src')]).slice(-9),command:$('pre').map(l=>l.innerText.slice(0,390))}});
log(name,JSON.stringify(dom).slice(0,3300));write('nav-'+name+'.json',dom);await c.close()}}}finally{await b.close()}}
check().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>srv.kill())
