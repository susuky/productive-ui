const {chromium}=require('playwright'),fs=require('fs'),assert=require('assert/strict');
const text=fs.readFileSync('app/handout.md','utf8');
const url='file://'+process.cwd()+'/app/index.html';
const failures=[];
(async()=>{const b=await chromium.launch();
async function fresh(width=1280,phone=false){
const c=await b.newContext({viewport:{width,height:width<500?568:720},hasTouch:phone,isMobile:phone});
const p=await c.newPage();p.setDefaultTimeout(3000);
p.on('dialog',d=>d.accept());p.on('pageerror',e=>failures.push(String(e)));await p.goto(url);
return p;}
const line=async p=>p.evaluate(()=>editor.getCursor().line);
async function load(p,data=text,name='work.md'){
await p.setInputFiles('#fileInput',{name,mimeType:'text/plain',buffer:Buffer.from(data)});
await p.waitForTimeout(100);}
async function download(p,id){
await p.click('#savebutton');const promise=p.waitForEvent('download');await p.click('#'+id);const file=await promise;
const path='checks/'+id+'.download';await file.saveAs(path);return fs.readFileSync(path,'utf8');}
async function run(name,f){try{await f();console.log('OK',name)}catch(e){console.log('FAIL',name,String(e.stack).slice(0,500));failures.push(name)}}
try{
const p=await fresh();
await run('legacy, parse, select, reading and typing',async()=>{
await p.evaluate(t=>localStorage.setItem('content',t),text);await p.reload();
assert.equal(await p.evaluate(()=>editor.getValue()),text);
assert.deepEqual(await p.evaluate(()=>chapters.map(c=>c.line)),[0,4,13,17,30,34,38]);
await p.keyboard.press('Alt+o');await p.keyboard.press('End');await p.keyboard.press('ArrowUp');await p.keyboard.press('Enter');
assert.equal(await line(p),34);await p.keyboard.press('Alt+r');
assert.equal(await p.evaluate(()=>document.activeElement===out),true);
await p.click('#chapters button:nth-child(3)');
await p.click('#readbutton');assert.equal(await line(p),13);
await p.keyboard.type('Z');assert.equal(await p.evaluate(()=>editor.getLine(13)),'Z## Notes');await p.keyboard.press('Control+z');
assert.equal(await p.evaluate(()=>editor.getValue()),text);
await p.evaluate(()=>editor.setSelection({line:2,ch:0},{line:2,ch:1}));
await p.keyboard.press('Control+b');assert.equal(await p.evaluate(()=>editor.getLine(2).startsWith('**A**')),true);
await p.keyboard.press('Control+z');assert.equal(await p.evaluate(()=>editor.getValue()),text);
});
await run('bookmark changes, exact cursor, reopen and edit anchors',async()=>{
await p.click('#chapters button:nth-child(6)');await p.keyboard.press('ArrowRight');await p.keyboard.press('Alt+b');await p.fill('#name','南門');await p.keyboard.press('Enter');
await p.click('#marks button[title^=Rename]');await p.fill('#name','South gate 南門');await p.keyboard.press('Enter');
await p.reload();assert.equal(await p.evaluate(()=>marks[0].name),'South gate 南門');
await p.evaluate(()=>editor.replaceRange('New paragraph.\n\n',{line:0,ch:0}));
await p.click('#marks button.jump');assert.equal(await line(p),36);assert.equal(await p.evaluate(()=>editor.getCursor().ch),1);
await p.keyboard.press('Control+s');await p.reload();assert.equal(await line(p),36);
});
await run('native downloads and clean context import',async()=>{
const md=await download(p,'saveas-markdown');assert.equal(md,'New paragraph.\n\n'+text);
const html=await download(p,'saveas-html');assert(html.includes('<h2>Notes</h2>'));assert(!html.includes('data-md-line'));
const workspace=await download(p,'workspace');assert.equal(JSON.parse(workspace).markdown,md);
const q=await fresh();await load(q,workspace,'bundle.workspace.json');assert.equal(await q.evaluate(()=>editor.getValue()),md);
assert.equal(await q.evaluate(()=>marks[0].name),'South gate 南門');await q.click('#marks button.jump');assert.equal(await line(q),36);
await load(q,'{oops','broken.json');assert.equal(await q.evaluate(()=>editor.getValue()),md);assert.equal(await q.evaluate(()=>marks[0].name),'South gate 南門');
await q.click('#marks button[title^=Remove]');assert.equal(await q.locator('.mark').count(),0);
await q.click('#message button');assert.equal(await q.locator('.mark').count(),1);
await q.click('#marks button[title^=Remove]');await q.reload();assert.equal(await q.locator('.mark').count(),0);
});
await run('mixed line endings, Setext and two kinds of code',async()=>{
const value='Heading\r\n===\r\n\n~~~md\n# fake\r\n~~~\r\n\n    ## indented\n\n## *One* ##\r\n\r\n世界\n';
await load(p,value);
assert.deepEqual(await p.evaluate(()=>chapters.map(c=>c.title)),['Heading','One']);
assert.equal(await p.locator('.mark').count(),0);
assert.equal(await download(p,'saveas-markdown'),value);
});
await run('failed local save and retry',async()=>{
await p.evaluate(()=>{window.original=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw Error('quota')}});
await p.click('#browsersavebutton');assert((await p.textContent('#message')).includes('failed'));
await p.evaluate(()=>Storage.prototype.setItem=window.original);await p.click('#browsersavebutton');
assert.equal(await p.evaluate(()=>localStorage.getItem('content')===fullText()),true);
});
for(const width of [390,320])await run('phone '+width,async()=>{
const q=await fresh(width,true);await load(q);
await q.tap('#navToggle');await q.tap('#chapters button:nth-child(6)');assert.equal(await line(q),34);
await q.tap('#quickAdd');await q.fill('#name','Evening visit');await q.tap('#apply');
await q.tap('#readbutton');await q.tap('#navToggle');await q.tap('#chapters button:nth-child(3)');
await q.tap('#readbutton');assert.equal(await line(q),13);
await q.tap('#navToggle');await q.tap('#marks button.jump');assert.equal(await line(q),34);
await q.tap('#readbutton');await q.evaluate(()=>out.scrollTo(0,blockY(blockAt(38))-24));await q.waitForTimeout(100);
await q.tap('#readbutton');assert.equal(await line(q),38);
await q.tap('#more');await q.tap('#nightbutton');await q.screenshot({path:'checks/night'+width+'.png'});
await q.tap('#navToggle');await q.tap('#marks button[title^=Rename]');await q.fill('#name','Correction');await q.tap('#apply');
await q.tap('#marks button[title^=Remove]');assert.equal(await q.locator('.mark').count(),0);
assert.equal(await q.evaluate(()=>document.body.scrollWidth),width);
});
await run('long document, manual read scroll and cursor',async()=>{
const t=Array.from({length:85},(_,i)=>'## Step '+i+'\n\nMultilingual text 文章 '+i+'\n\n').join('');
await load(p,t);await p.locator('#chapters button').nth(78).click();await p.waitForTimeout(100);
assert.equal(await line(p),312);await p.click('#readbutton');await p.evaluate(()=>out.scrollTop=blockY(blockAt(170))-25);await p.waitForTimeout(100);await p.click('#readbutton');
assert.equal(await line(p),170);await p.keyboard.type('hello');assert.equal(await p.evaluate(()=>editor.getLine(170).slice(0,5)),'hello');
});
}finally{await b.close();console.log('Failures',failures);if(failures.length)process.exitCode=1}})();
