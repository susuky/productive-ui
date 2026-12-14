const fs=require('node:fs'),{chromium}=require('playwright'),srv=require('child_process').spawn('/usr/bin/python3',['-m','http.server','18943','--bind','127.0.0.1','-d','../../../docs'],{stdio:'ignore'}),log=console.log;
const local='http://127.0.0.1:18943/arena/',live='https://susuky.github.io/productive-ui/arena/',sizes=[[1440,900],[390,640],[320,480]],wait=n=>new Promise(r=>setTimeout(r,n)),write=(f,s)=>fs.writeFileSync(f,typeof s==='string'?s:JSON.stringify(s,null,2));
async function check(){
let b=await chromium.launch({headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'});
try{for(let source of ['local','live']){let base=source==='live'?live:local;
let ctx=async(i=0,script=true)=>await b.newContext({viewport:{width:sizes[i][0],height:sizes[i][1]},isMobile:i>0,hasTouch:i>0,javaScriptEnabled:script,locale:'en-US'});

let c=await ctx(1),p=await c.newPage();p.setDefaultTimeout(7500);let data=[];let record=async(label)=>{await wait(340);let anchor=p.getByRole('link',{name:'Task prompt',exact:true});await anchor.scrollIntoViewIfNeeded();await p.screenshot({path:'restore-'+source+'-'+label+'.png'});let val={label,href:p.url(),run:await p.locator('#run-select option:checked').innerText(),prompt:await anchor.getAttribute('href')};data.push(val);log(source,label,val.href.split('?')[1],val.run.slice(0,18),val.prompt);write('restore-'+source+'.json',data)};
for(let task of ['sixth-heat-sheet','graph-notes']){
await p.goto(base+'?view=results&run=sixth-g12',{waitUntil:'domcontentloaded',timeout:18000});await p.locator('#conditions-tab').tap();await p.locator('#prepare-task').selectOption(task);await p.locator('#prepare-arm').selectOption('no-skill');await wait(230);log('run',p.url(),await p.locator('pre:visible').first().innerText());await p.locator('#runs-tab').tap();await record(task+'-return');await p.reload({waitUntil:'domcontentloaded',timeout:20000});await record(task+'-reload');}
await c.close()}}finally{await b.close()}}
check().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>srv.kill())
