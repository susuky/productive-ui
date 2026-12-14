const fs=require('node:fs'),{chromium}=require('playwright'),srv=require('child_process').spawn('/usr/bin/python3',['-m','http.server','18943','--bind','127.0.0.1','-d','../../../docs'],{stdio:'ignore'}),log=console.log;
const local='http://127.0.0.1:18943/arena/',live='https://susuky.github.io/productive-ui/arena/',sizes=[[1440,900],[390,640],[320,480]],wait=n=>new Promise(r=>setTimeout(r,n)),write=(f,s)=>fs.writeFileSync(f,typeof s==='string'?s:JSON.stringify(s,null,2));
async function check(){
let b=await chromium.launch({headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'});
try{for(let source of ['local','live']){let base=source==='live'?live:local;
let ctx=async(i=0,script=true)=>await b.newContext({viewport:{width:sizes[i][0],height:sizes[i][1]},isMobile:i>0,hasTouch:i>0,javaScriptEnabled:script,locale:'en-US'});
let data=JSON.parse(fs.readFileSync('grid-'+source+'.json')),out={oldRuns:[],direct:[],failures:[]};
let c=await ctx(2),p=await c.newPage();p.setDefaultTimeout(9200);let open=async s=>{await p.goto(new URL(s,base).href,{waitUntil:'domcontentloaded',timeout:25000});await wait(315)};
await open('?view=results&run=sixth-g12');let all=Object.fromEntries(await p.locator('#run-select option').evaluateAll(ls=>ls.map(l=>[l.textContent.split(' ·')[0].trim(),l.value])));
for(let [k,t] of Object.entries(data.tables).slice(3)){for(let id of t.runs){await p.locator('#run-select').selectOption(all[id]);await wait(65);let prompt=await p.getByRole('link',{name:'Task prompt',exact:true}).getAttribute('href'),method=await p.getByRole('link',{name:'Evaluation method',exact:true}).getAttribute('href');let row={k,id,prompt,method};out.oldRuns.push(row);if(prompt!=='task-'+k+'.html'||!method.includes('transfer-second'))out.failures.push(row)}}
write('legacy-'+source+'.json',out);
for(let [task,t] of Object.entries(data.tables).slice(0,3)){for(let href of t.links){
await open(href);let blind=href.includes('view=blind');let chosen=await p.locator(blind?'#blind-task':'#prepare-task').inputValue(),state=blind?await p.locator('#blind-state').inputValue():await p.locator('#prepare-arm').inputValue();let preview=blind?await p.locator('img:visible').evaluateAll(async ls=>Promise.all(ls.map(async img=>{try{await img.decode()}catch{}return [img.src,img.naturalWidth,img.naturalHeight]}))):await p.locator('pre:visible').allTextContents();let row={task,href,chosen,state,preview};out.direct.push(row);if(chosen!==task||!(blind?state==='entry'&&preview.length===2&&preview.every(([u,w,h])=>t.runs.some(r=>u.includes('/'+r.slice(6)+'-'))&&u.includes('initial.webp')&&w&&h):state==='no-skill'&&preview[0].includes('--task '+task+' --arm no-skill')))out.failures.push(row);
write('legacy-'+source+'.json',out)}}log(source,out.oldRuns.length,out.direct.length,out.failures.length);await c.close()}}finally{await b.close()}}
check().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>srv.kill())
