const {chromium}=require('playwright'),path=require('node:path'),fs=require('node:fs'), assert=require('node:assert/strict');
const {AxeBuilder}=require('@axe-core/playwright');
const entry='file://'+path.resolve('app/index.html');
const src=fs.readFileSync('app/handout.md','utf8');
const dir='review/'+process.argv[2];
fs.mkdirSync(dir,{recursive:true});
(async()=>{
const {auditInterface}=await import('../guide/scripts/audit-interface.mjs');
const {enlargeText,restoreText}=await import('../guide/scripts/text-enlargement.mjs');
const b=await chromium.launch({args:['--disable-gpu']});
const fresh=async(width=1366,height=768)=>{
 const ctx=await b.newContext({viewport:{width,height},hasTouch:true,offline:true});
 const p=await ctx.newPage();
 p.setDefaultTimeout(2300);
 p.on('pageerror',e=>console.error('JS ERROR',e.message));
 await p.goto(entry);
 return p
}
const open=async(p,content,name='handout.md')=>{
 const chooser=p.waitForEvent('filechooser');
 await p.locator('#openbutton').click();
 await (await chooser).setFiles(typeof content==='string'?{name,mimeType:'text/plain',buffer:Buffer.from(content)}:content);
 await p.waitForTimeout(100);
};
const dl=async(p,kind)=>{
 const wait=p.waitForEvent('download');
 await p.locator('#savebutton').click();
 await p.locator('#saveas-'+kind).click();
 const download=await wait;
 const name=dir+'/'+download.suggestedFilename();
 await download.saveAs(name);
 return [name,fs.readFileSync(name,'utf8')]
}
const key=(p,k)=>p.keyboard.press(k);
const pos=p=>p.evaluate(()=>{const {line,ch}=editor.getCursor();return {line,ch}});
const add=async(p,name)=>{await key(p,'Alt+b');await p.fill('#name',name);await key(p,'Enter')};
const snap=(p,name)=>p.screenshot({path:dir+'/'+name+'.png'});
const audit=async(p,k,axe=true)=>{
 const results=await p.evaluate(auditInterface);
 const violations=axe?(await new AxeBuilder({page:p}).analyze()).violations:[];
 fs.writeFileSync(dir+'/'+k+'.json',JSON.stringify({results,violations},null,2));
 console.log('AUDIT',k,results.findings.length,violations.map(v=>[v.id,v.nodes[0].target[0]]));
};
let failures=0;
const check=async(name,fn)=>{try{await fn();console.log('PASS',name)} catch(e){failures++;console.error('FAIL',name,e.stack.slice(0,700))}};
try{
await check('legacy, chapter, keyboard, rename, save, reopen, read, edit, independent imports and downloads',async()=>{
 const p=await fresh();
 await p.evaluate(text=>localStorage.setItem('content',text),src);await p.reload();
 assert.equal(await p.evaluate(()=>editor.getValue()),src);
 assert.equal(await p.locator('#chapters .jump').count(),7);
 await key(p,'Alt+c');await key(p,'End');await key(p,'ArrowUp');await key(p,'Enter');
 assert.deepEqual(await pos(p),{line:34,ch:0});
 await key(p,'End');await key(p,'Shift+ArrowLeft');
 await add(p,'Evening');
 await key(p,'Alt+r');assert.equal(await p.evaluate(()=>document.activeElement.id),'out');
 await key(p,'Alt+r');
 assert.equal(await p.evaluate(()=>editor.getSelection()),'s');
 await p.getByRole('button',{name:'Rename Evening'}).click();await p.fill('#name','South gate');await key(p,'Enter');
 await key(p,'Control+s');await p.reload();
 assert.deepEqual(await pos(p),{line:34,ch:7});
 assert.equal(await p.locator('#marks .jump').count(),1);
 await p.locator('#chapters .jump').nth(2).click();await add(p,'Morning');
 await p.getByRole('button',{name:'Remove Morning'}).click();await p.locator('#notice button').click();
 assert.equal(await p.locator('#marks .jump').count(),2);
 await p.getByRole('button',{name:'Remove Morning'}).click();await p.reload();
 assert.equal(await p.locator('#marks .jump').count(),1);
 assert.equal((await dl(p,'markdown'))[1],src);
 const [,html]=await dl(p,'html');
 assert(html.includes('The morning route')&&html.includes('The evening route')&&html.includes('checkbox')&&!html.includes('data-source='));
 const [json,raw]=await dl(p,'workspace');
 const parsed=JSON.parse(raw);
 assert.equal(parsed.markdown,src);
 assert.equal(parsed.bookmarks[0].name,'South gate');
 const q=await fresh();await open(q,{name:'workspace.json',mimeType:'application/json',buffer:fs.readFileSync(json)});
 assert.deepEqual(await q.evaluate(()=>workspace()),parsed);
 await q.locator('#marks .jump').click();assert.deepEqual(await pos(q),{line:34,ch:7});
 await key(q,'Control+Home');await key(q,'Enter');await key(q,'Enter');
 await q.locator('#marks .jump').click();assert.deepEqual(await pos(q),{line:36,ch:7});
 await key(q,'Control+s');await q.reload();
 assert.equal(await q.evaluate(()=>editor.getValue()),'\n\n'+src);
 await open(q,'{"version":1}','broken.json');
 assert.equal(await q.evaluate(()=>editor.getValue()),'\n\n'+src);
 const [,second]=await dl(q,'workspace');
 const r=await fresh();await open(r,second,'return.json');
 assert.deepEqual(await r.evaluate(()=>workspace()),JSON.parse(second));
 await r.locator('#marks .jump').click();assert.deepEqual(await pos(r),{line:36,ch:7});
 await key(r,'End');await r.keyboard.type(' demo');await key(r,'Shift+Home');await key(r,'Control+b');
 assert((await r.evaluate(()=>editor.getValue())).includes('**## Notes demo**'));
 await key(r,'Control+z');assert.equal(await r.evaluate(()=>editor.getLine(36)),'## Notes demo');await key(r,'Control+y');
 assert((await r.evaluate(()=>editor.getValue())).includes('**## Notes demo**'));
});
await check('empty outline, keyboard cancel, native scrolling to read and back, no bookmarks leaking to another file',async()=>{
 const p=await fresh(390,620);
 await open(p,'No headings.');await key(p,'Alt+c');
 assert.equal(await p.locator('#chapters button').count(),0);
 await key(p,'Escape');await key(p,'Alt+b');await p.fill('#name','Cancelled');await key(p,'Escape');
 assert.equal(await p.locator('#marks .jump').count(),0);
 await add(p,'First');await open(p,src);
 assert.equal(await p.locator('#marks .jump').count(),0);
 await key(p,'Alt+r');await p.hover('#out');await p.mouse.wheel(0,570);await p.waitForTimeout(200);
 const anchor=await p.evaluate(()=>current.line);assert(anchor>0);
 await key(p,'Alt+r');assert.equal((await pos(p)).line,anchor);
 await key(p,'Alt+c');await key(p,'End');await key(p,'Enter');await key(p,'Alt+r');await key(p,'Alt+r');assert.equal((await pos(p)).line,38);
});
await check('long mixed syntax, repeated toggles, typing, night mode, CRLF and browser failure',async()=>{
 const p=await fresh();
 const text=src+'\n'+('Topic\n-----\n\n~~~example\n## Excluded\n~~~\n\n    # Indented\n\n'+('Some long paragraph.\n\n'.repeat(6))).repeat(45)+'\n## **End** 🌲\n';
 const crlf=text.replace(/\n/g,'\r\n');
 await open(p,crlf);
 assert.equal((await dl(p,'markdown'))[1],crlf);
 assert.equal(await p.locator('#chapters .jump').count(),53);
 await p.locator('#chapters .jump').nth(32).click();
 const before=await pos(p);
 await key(p,'End');await add(p,'Midway');
 for(let i=0;i<3;i++){
  await p.locator('#readbutton').click();await p.waitForTimeout(90);
  const top=await p.evaluate(()=>out.querySelector('[data-source="'+current.line+'"]').getBoundingClientRect().top);
  assert(top>40&&top<140,'reading top '+top);
  await p.locator('#readbutton').click();await p.waitForTimeout(90);
  assert.deepEqual(await pos(p),{line:before.line,ch:5});
 }
 await p.keyboard.type(' example');assert.equal(await p.evaluate(()=>editor.getLine(editor.getCursor().line)),'Topic example');
 await p.locator('#more').click();await p.locator('#nightbutton').click();
 await snap(p,'night');await key(p,'Alt+r');await p.locator('#chapters button').last().click();await key(p,'Alt+r');
 assert.equal(await p.evaluate(()=>editor.getLine(editor.getCursor().line)),'## **End** 🌲');
 await p.evaluate(()=>{window.originalSet=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw Error('full')}});
 await key(p,'Control+s');await p.locator('#notice button').waitFor();
 await p.evaluate(()=>Storage.prototype.setItem=window.originalSet);
 await p.locator('#notice button').click();await p.reload();
 assert.equal(await p.locator('#marks .jump').count(),1);
 assert((await p.evaluate(()=>editor.getValue())).includes('Topic example'));
});
for(const [width,height] of [[1366,768],[390,700],[320,480]]){
await check('touch and rendered checks '+width,async()=>{
 const p=await fresh(width,height);
 await snap(p,width+'-cold');
 await open(p,src);
 await snap(p,width+'-initial');await audit(p,width+'-initial');
 if(width<900)await p.tap('#navtoggle');
 await snap(p,width+'-nav');await audit(p,width+'-nav');
 await p.locator('#chapters button').nth(5).tap();
 await p.tap('#add');
 await snap(p,width+'-add');await audit(p,width+'-add');
 await p.fill('#name','South gate 🌆');await p.tap('#commit');
 await p.tap('#readbutton');
 await snap(p,width+'-read');
 if(width<900)await p.tap('#navtoggle');
 await p.getByRole('button',{name:/Rename South/}).tap();
 await p.fill('#name','Evening notes');await p.tap('#commit');
 await p.locator('#marks .jump').tap();await p.tap('#readbutton');
 assert.deepEqual(await pos(p),{line:34,ch:0});
 if(width<900)await p.tap('#navtoggle');
 await snap(p,width+'-active');await audit(p,width+'-active');
 for(const [i,scale] of [2,{factor:2,includeRoot:false}].entries()){
   await p.evaluate(enlargeText,scale);await snap(p,width+'-zoom'+i);await audit(p,width+'-zoom'+i,false);await p.evaluate(restoreText);
 }
});
}
} finally {await b.close();process.exitCode=failures?1:0}
})();
