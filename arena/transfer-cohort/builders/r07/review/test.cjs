const {chromium}=require('playwright'), assert=require('node:assert/strict'),fs=require('node:fs'),AxeBuilder=require('@axe-core/playwright').default;
(async()=>{
const b=await chromium.launch({headless:true,args:['--no-sandbox']});
const {auditInterface}=await import('../guide/scripts/audit-interface.mjs');
const {enlargeText,restoreText}=await import('../guide/scripts/text-enlargement.mjs');
const uri='file://'+process.cwd()+'/app/index.html';
const md='# Facilitation lab\n\n## **Practice**\n\n~~~markdown\n# Fenced fake\n~~~\n\n    ## Indented fake\n\n'+
Array.from({length:28},(_,i)=>'## Lesson '+(i+1)+'\n\nA paragraph for the workshop.\n\n### Practice\n\nRecord your notes here.\n\n').join('')+'Last workshop\n---\n\n最後一段。\n';
const errors=[];
async function make(width=1240,height=750){
let c=await b.newContext({viewport:{width,height}});let p=await c.newPage();p.setDefaultTimeout(2400);
p.on('pageerror',e=>{errors.push(e.message);console.log('Error',e.message)});
await p.goto(uri);return p;
}
async function audit(page,scope){
 const result=await page.evaluate(auditInterface);
 const axe=await new AxeBuilder({page}).analyze();
 console.log(scope,'audit',JSON.stringify(result.findings).slice(0,750),'axe',axe.violations.map(v=>[v.id,v.nodes[0].target,v.nodes[0].failureSummary.slice(0,200)]));
 for(const value of [2,{factor:2,includeRoot:false}]){
   await page.evaluate(enlargeText,value);
   const res=await page.evaluate(auditInterface);
   console.log('text',value,JSON.stringify(res.findings).slice(0,425),await page.evaluate(()=>[document.body.scrollWidth,innerWidth]));
   await page.evaluate(restoreText);
 }
}
async function snap(p,name){await p.screenshot({path:'review/'+name+'.png'})}
async function line(p){return p.evaluate(()=>editor.getCursor().line)}
async function download(p,format){
 await p.click('#savebutton');
 const pending=p.waitForEvent('download');await p.click('#saveas-'+format);
 const file=await pending;return fs.readFileSync(await file.path(),'utf8');
}
async function open(p,name,data){await p.setInputFiles('#fileInput',{name,mimeType:'text/plain',buffer:Buffer.from(data)});await p.waitForTimeout(140)}
try{
let p=await make();
await p.evaluate(value=>localStorage.setItem('content',value),md);
await p.reload();assert.equal(await p.evaluate(()=>editor.getValue()),md);
assert.equal(await p.locator('#chapters .jump').count(),59);
const second=md.split('\n').findIndex((v,i)=>i>75&&v==='### Practice');
await p.click('#chapters [data-line="'+second+'"]');assert.equal(await line(p),second);
await p.keyboard.press('Alt+b');await p.fill('#markName','Write intro ✽');await p.keyboard.press('Enter');
await p.click('#bookmarks .row button:last-child');
await p.fill('#markName','Discussion prompts');await p.click('#commitMark');
await p.evaluate(()=>editor.replaceRange('One new line\n\n',{line:0,ch:0}));
await p.click('#bookmarks .jump');assert.equal(await line(p),second+2);
console.log('legacy, 59 headings, edit +2, rename, jump OK',second+2);
await p.click('#readbutton');await p.waitForTimeout(100);await snap(p,'reading');
console.log('reading',await p.evaluate(()=>[position(),document.activeElement.id, out.scrollTop,atLine(position().line).el.getBoundingClientRect().top]));
await p.click('#readbutton');assert.equal(await line(p),second+2);
await p.keyboard.press('Alt+o');await p.fill('#filter','Lesson 23');await p.keyboard.press('ArrowDown');await p.keyboard.press('Enter');
const target=md.split('\n').indexOf('## Lesson 23')+2;
assert.equal(await line(p),target);await p.keyboard.press('Alt+r');await p.evaluate(()=>out.scrollTop+=500);await p.waitForTimeout(150);
const read=await p.evaluate(()=>readPos.line);assert(read>target);await p.keyboard.press('Alt+r');assert.equal(await line(p),read);
await p.evaluate(()=>editor.setSelection({line:0,ch:0},{line:0,ch:3}));
await p.keyboard.press('Control+b');assert.equal(await p.evaluate(()=>editor.getLine(0)),'**One** new line');
await p.keyboard.press('Control+z');await p.keyboard.press('Control+s');
await p.reload();await p.click('#bookmarks .jump');assert.equal(await line(p),second+2);
const full='One new line\n\n'+md;
assert.equal(await download(p,'markdown'),full);
const html=await download(p,'html');assert(html.includes('<h3>Practice</h3>')&&html.includes('最後一段。')&&!html.includes('data-source'));
const ws=await download(p,'workspace');assert.equal(JSON.parse(ws).markdown,full);
console.log('read and return, scroll, shortcut, reopen, all downloads OK');
let q=await make(390,680);
await open(q,'import.workspace.json',ws);await q.reload();
assert.equal(await q.evaluate(()=>editor.getValue()),full);
await q.click('#outlineToggle');await snap(q,'q390');
await q.click('#bookmarks .jump');assert.equal(await line(q),second+2);
await q.click('#readbutton');await q.click('#outlineToggle');await q.click('#chapters .jump:last-child');await q.waitForTimeout(80);
await snap(q,'last');await q.click('#readbutton');
assert.equal(await line(q),full.split('\n').indexOf('Last workshop'));
await q.setViewportSize({width:320,height:500});await q.click('#outlineToggle');await q.click('#bookmarks .row button:last-child');
await snap(q,'rename');await q.click('#removeMark');await q.click('#confirmRemove');await q.reload();
assert.equal(await q.locator('#bookmarks .row').count(),0);
console.log('fresh profile + transfer, mobile, last, remove, reload OK');
await open(p,'test.md','\ufeff\r\n# 重點\r\n\r\n內容\r\n');
assert.equal(await download(p,'markdown'),'\ufeff\r\n# 重點\r\n\r\n內容\r\n');
await open(p,'invalid.workspace.json','{"marks":[]}');await p.waitForSelector('#problem[open]');await p.click('#problem [data-close]');
assert.equal(await p.evaluate(()=>editor.getLine(1)),'# 重點');
await p.evaluate(()=>{window.orig=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw Error('full')}});
await p.click('#browsersavebutton');await p.waitForSelector('#problem[open]');
await p.evaluate(()=>Storage.prototype.setItem=window.orig);await p.click('#retry');
console.log('CRLF, BOM, invalid workspace, failed save/retry OK');
await open(p,'sample.md','# Team planning\n\n## Prepare\n\nDecide on a time.\n\n## Discuss\n\n- Everyone speaks in turn.\n- [ ] Prepare notes.\n');
await audit(p,'desktop');await p.click('#nightbutton');await snap(p,'night');
await audit(p,'night');
await q.click('#outlineToggle');await audit(q,'320');
console.log('page errors',errors);
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

