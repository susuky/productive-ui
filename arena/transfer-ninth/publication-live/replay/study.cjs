const {chromium}=require('playwright'),fs=require('fs'),assert=require('assert').strict
const {LIVE,OUT,W,R}=process.env, base=new URL('.',LIVE)
const widths=[[1440,900,'desktop'],[390,640,'mobile'],[320,480,'short']]
const tasks=['warp','translate','svg']
const info=p=>p.evaluate(()=>{let a=document.activeElement,r=a.getBoundingClientRect();return {url:location.href,focus:a.tagName,name:a.innerText?.slice(0,44),id:a.id,href:a.href,centerY:Math.round(r.top+r.height/2),scroll:scrollY,height:innerHeight,width:innerWidth,scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight}})
;(async()=>{const b=await chromium.launch();let runs=[];
try{
for(let [width,height,size] of widths){
let mobile=width<500;let c=await b.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,permissions:['clipboard-write','clipboard-read'],acceptDownloads:true})
const p=await c.newPage();p.setDefaultTimeout(15500)
const activate=async x=>{if(typeof x==='string')x=p.locator(x);if(mobile)await x.tap();else {await x.focus();await p.keyboard.press('Enter')}}
const shot=async name=>p.screenshot({path:OUT+'/'+width+'-'+name+'.png'})
for(let task of tasks){
let t='ninth-'+task,label=width+'-'+task,rec={width,height,task,commands:[],previews:[]};runs.push(rec)
const imageCheck=async()=>{await p.waitForFunction(()=>document.querySelectorAll('#pair img').length===2&&[...document.querySelectorAll('#pair img')].every(x=>x.complete&&x.naturalWidth))
let state=await p.evaluate(()=>({url:location.href,viewport:document.querySelector('#blind-viewport').value,state:document.querySelector('#blind-state').value,status:document.querySelector('#blind-status').textContent,anonymous:document.querySelector('#pair').innerText,images:[...document.querySelectorAll('#pair img')].map(x=>[x.src,x.naturalWidth,x.naturalHeight,x.alt]),locked:document.querySelector('#reveal').disabled}));rec.previews.push(state)
let v=widths.find(x=>x[2]===state.viewport)
assert.equal(state.images.length,2);assert.ok(state.images.every(x=>x[1]===v[0]&&x[2]===v[1]&&x[0].includes(state.state==='entry'?'initial.webp':'active.webp')));assert.ok(state.locked&&!/oil ui|productive ui|skill|release|j\d\d/i.test(state.anonymous));return new URL(state.url).searchParams.get('pair')}
try{
rec.study=(await p.goto(LIVE)).status();rec.studyStart=await info(p)
if(mobile&&task==='warp')await shot('study')
const brief=p.locator('a[href="task-'+t+'.html"]');rec.studyTrials=(await p.locator('a[href*="run=ninth-"]').count());await activate(brief);await p.waitForURL('**/task-'+t+'.html');rec.brief={...await info(p),text:await p.locator('pre').innerText()}
assert.equal(rec.brief.text.trim(),fs.readFileSync('arena/transfer-ninth/inputs/'+task+'/TASK.md','utf8').trim())
await activate(p.getByRole('link',{name:'Run this task'}));await p.locator('#prepare-task').waitFor();await p.waitForTimeout(175);rec.runStart=await info(p);assert.equal(await p.locator('#prepare-task').inputValue(),t)
for(let arm of ['no-skill','productive-ui','productive-ui-candidate','oil-ui']){
 await p.selectOption('#prepare-arm',arm)
 let command=await p.locator('#prepare-command').innerText();await activate('#copy-prepare');await p.waitForFunction(()=>document.querySelector('#copy-status').innerText.length>0)
 let clip=await p.evaluate(()=>navigator.clipboard.readText());rec.commands.push({arm,command,clip,url:p.url()});assert.equal(command,clip);assert.ok(command.includes('--task '+t+' ')&&command.includes('--condition '+(arm==='productive-ui'?'release':arm==='productive-ui-candidate'?'candidate':arm)))
}
if(task==='svg')await shot('command')
await activate('#prepare-prompt');await p.waitForURL('**/task-'+t+'.html');await p.goBack({waitUntil:'domcontentloaded'});await p.locator('#prepare-prompt').waitFor();await p.waitForTimeout(350);rec.focusAfterBrief=await info(p)
await activate('#runs-tab');await p.waitForTimeout(220);rec.run=await info(p);const prompt=p.locator('#run-content .links').getByText('Task prompt',{exact:true});await activate(prompt);await p.waitForURL('**/task-'+t+'.html');await p.goBack({waitUntil:'domcontentloaded'});await prompt.waitFor();await p.waitForTimeout(390);rec.focusAfterResultBrief=await info(p)
await activate('#blind-tab');await p.locator('#blind-viewport').waitFor();assert.equal(await p.locator('#blind-task').inputValue(),t);await p.selectOption('#blind-viewport',size);await p.selectOption('#blind-state','entry');const pair=await imageCheck()
await p.selectOption('#blind-state','active');assert.equal(await imageCheck(),pair)
await p.reload({waitUntil:'domcontentloaded'});assert.equal(await imageCheck(),pair);if(task==='translate'){await p.locator('#pair').scrollIntoViewIfNeeded();await shot('previews')}
await activate('#shuffle');const newPair=await imageCheck();assert.notDeepEqual(newPair.split(',').sort(),pair.split(',').sort())
await activate('[data-vote="task"][data-choice="tie"]');assert.ok(await p.locator('#reveal').isDisabled());await activate('[data-vote="craft"][data-choice="b"]');await activate('#reveal');rec.reveal=await p.locator('#blind-status').innerText();rec.afterVote=await info(p)
if(task==='svg'){await p.locator('#blind-status').scrollIntoViewIfNeeded();await shot('reveal')}
assert.ok(newPair.split(',').every(x=>rec.reveal.includes(x)))
await p.reload({waitUntil:'domcontentloaded'});const next=await imageCheck();assert.notDeepEqual(next.split(',').sort(),newPair.split(',').sort())
const [dl]=await Promise.all([p.waitForEvent('download'),activate('#export-votes')]);const path=OUT+'/'+label+'-votes.json';await dl.saveAs(path);let saved=JSON.parse(fs.readFileSync(path));rec.imported=saved.at(-1);assert.deepEqual(saved,await p.evaluate(()=>JSON.parse(localStorage.getItem('productive-arena-votes'))));assert.equal(saved.length,tasks.indexOf(task)+1);assert.equal(rec.imported.taskPreference,'tie');assert.equal(rec.imported.visualPreference,'b');assert.equal(rec.imported.a+','+rec.imported.b,newPair)
rec.finished=true
}catch(e){rec.error=e.stack;await shot(task+'-halt')}
console.log(label,rec.commands.length,rec.previews.length,rec.focusAfterBrief?.id,rec.focusAfterResultBrief?.name,rec.error?.slice(0,390)||'ok')
fs.writeFileSync(OUT+'/study.json',JSON.stringify(runs,null,2)+'\n')
}
await c.close()
}
}finally{await b.close()}})()
