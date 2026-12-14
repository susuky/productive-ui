const fs=require('node:fs'),{chromium}=require('playwright'),srv=require('child_process').spawn('/usr/bin/python3',['-m','http.server','18943','--bind','127.0.0.1','-d','../../../docs'],{stdio:'ignore'}),log=console.log;
const local='http://127.0.0.1:18943/arena/',live='https://susuky.github.io/productive-ui/arena/',sizes=[[1440,900],[390,640],[320,480]],wait=n=>new Promise(r=>setTimeout(r,n)),write=(f,s)=>fs.writeFileSync(f,typeof s==='string'?s:JSON.stringify(s,null,2));
async function check(){
let b=await chromium.launch({headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'});
try{for(let source of ['local','live']){let base=source==='live'?live:local;
let ctx=async(i=0,script=true)=>await b.newContext({viewport:{width:sizes[i][0],height:sizes[i][1]},isMobile:i>0,hasTouch:i>0,javaScriptEnabled:script,locale:'en-US'});

let from=JSON.parse(fs.readFileSync('grid-'+source+'.json')),tasks=Object.keys(from.tables).slice(0,3),viewports=['desktop','mobile','short'];let out={source,created:new Date(),trips:[],issues:[]};let save=()=>write('travel-'+source+'.json',out);
for(let i=0;i<3;i++){
 let c=await ctx(i),p=await c.newPage(),w=sizes[i][0],press=async s=>{let l=typeof s==='string'?p.locator(s):s;if(i)await l.tap();else{await l.focus();await p.keyboard.press('Enter')}await wait(210)},shot=async n=>await p.screenshot({path:source+'-'+w+'-'+n+'.png'});p.setDefaultTimeout(6000);
 let trip={w,visits:[],old:[]};out.trips.push(trip);let test=(ok,n,s)=>{if(!ok){log('ISSUE',source,w,n,JSON.stringify(s).slice(0,200));out.issues.push({w,n,s})}};p.on('pageerror',e=>out.issues.push({w,n:'pageerror',s:e.message}));
 try{
 let resp=await p.goto(base+'?view=results&run=sixth-g12',{waitUntil:'domcontentloaded',timeout:26000});trip.modified=resp.headers()['last-modified'];await p.locator('#run-select:visible').waitFor();trip.frame=await p.evaluate(()=>[innerWidth,document.documentElement.scrollWidth]);test(trip.frame[0]===w&&trip.frame[1]===w,'layout',trip.frame);await shot('start');await p.locator('#run-select').scrollIntoViewIfNeeded();await shot('results');
 let root=await p.getByRole('link',{name:'Task prompt',exact:true}).getAttribute('href');test(root==='task-sixth-graph-notes.html','initial g12',root);
 if(!i){await p.locator('#run-select').focus();await p.keyboard.press('ArrowUp');await wait(250);trip.keyUp=p.url();test(p.url().includes('run=sixth-g11'),'keyboard run',trip.keyUp);await p.keyboard.press('ArrowDown');await wait(220);trip.keyDown=p.url();test(trip.keyDown.includes('run=sixth-g12'),'keyboard return',trip.keyDown)}
 await press('#blind-tab');test(await p.locator('#blind-task').inputValue()==='sixth-graph-notes','blind g12',p.url());
 for(let task of tasks){
 await p.locator('#blind-task').selectOption(task);await p.locator('#blind-viewport').selectOption(viewports[i]);await p.locator('#blind-state').selectOption('active');await press('#shuffle');
 let links=await p.locator('img:visible').evaluateAll(async ls=>Promise.all(ls.map(async l=>{try{await l.decode()}catch{}return {url:l.src,width:l.naturalWidth,height:l.naturalHeight}})));
 let list=from.tables[task].runs.map(x=>x.substring(6));let pair=links.map(l=>l.url.match(/\/(g\d\d)-/)?.[1]);test(links.length===2&&pair[0]!==pair[1]&&pair.every(id=>list.includes(id))&&links.every(l=>l.width===w&&l.height===sizes[i][1]&&l.url.includes('-active.webp')),'anonymous '+task,links);
 let visit={task,links};trip.visits.push(visit);if(task===tasks[i]){await p.locator('img:visible').first().scrollIntoViewIfNeeded();await shot('blind')}
 }
 await press('#conditions-tab');
 for(let v of trip.visits){let task=v.task;await p.locator('#prepare-task').selectOption(task);await p.locator('#prepare-arm').selectOption('no-skill');await wait(200);let commands=await p.locator('pre:visible').allTextContents();let brief=await p.getByRole('link',{name:'Task brief',exact:true}).getAttribute('href');Object.assign(v,{commands,brief});test(commands.some(x=>x.includes('prepare --task '+task+' --arm no-skill'))&&commands.some(x=>x.includes('arena/transfer-sixth/judging/'+task.slice(6)+'/REVIEW.md'))&&brief==='task-'+task+'.html','reproduce '+task,v);if(task===tasks[i]){await p.locator('pre:visible').first().scrollIntoViewIfNeeded();await shot('run')}}
 for(let task of tasks.map(t=>t.slice(6))){await p.locator('#prepare-task').selectOption(task);await wait(150);let commands=await p.locator('pre:visible').allTextContents();let brief=await p.getByRole('link',{name:'Task brief',exact:true}).getAttribute('href');trip.old.push({task,commands,brief});test(commands[0]?.includes('prepare --task '+task+' --arm no-skill')&&brief==='task-'+task+'.html'&&!commands.join(' ').includes('transfer-sixth'),'old '+task,{commands,brief})}
 await press('#runs-tab');let l=p.getByRole('link',{name:'Task prompt',exact:true});await l.scrollIntoViewIfNeeded();trip.returned=[p.url(),await l.getAttribute('href')];log(source,w,trip.visits.length,trip.returned);save()
 }catch(e){await shot('failure').catch(()=>{});test(false,'automation',e.message.slice(0,800));save()}
 await c.close()
}
save();log(source,out.issues.length)
}}finally{await b.close()}}
check().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>srv.kill())
