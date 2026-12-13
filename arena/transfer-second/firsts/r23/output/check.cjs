const fs=require('fs'),assert=require('assert/strict');
const Axe=require('@axe-core/playwright').default;
require('./serve.cjs')(async(b,u)=>{
 const {auditInterface}=await import('../guide/scripts/audit-interface.mjs');
 const {enlargeText,restoreText}=await import('../guide/scripts/text-enlargement.mjs');
 async function start(url=u,m=false){
 const c=await b.newContext(m?{viewport:{width:320,height:568},isMobile:true,hasTouch:true}:{viewport:{width:1366,height:768}});
 const p=await c.newPage();p.on('pageerror',e=>console.log('page error',e.message));p.setDefaultTimeout(2300);
 await p.goto(url);await p.waitForSelector('.node');return p;
 }
 const p=await start(),v=async(sel)=>p.locator(sel).inputValue();
 const dot=fs.readFileSync('input/exhibit.dot','utf8');
 console.log('DOT',dot===await p.evaluate(()=>GraphvizOnline.editor.getValue()));
 await p.fill('#note','Design 🎛\n藝術');
 await p.click('[data-node="review_access"]');assert.equal(await v('#note'),'');
 await p.fill('#note','Access note');
 await p.selectOption('#depth','all');
 await p.click('[data-mode="out"]');
 await p.click('#plus');await p.waitForTimeout(220);
 await p.click('#share');const link=await v('#shareurl');
 const dl=await Promise.all([p.waitForEvent('download'),p.click('#export')]);
 const file=await dl[0].path(),s=JSON.parse(fs.readFileSync(file));console.log('snapshot',s.selected,s.notes,s.direction,s.camera,s.depth);
 assert.equal(s.notes.review_design,'Design 🎛\n藝術');
 const m=await start(link,true);
 console.log('mobile',await m.innerText('#node-id'),await m.inputValue('#note'),await m.innerText('#scale'));
 await m.screenshot({path:'output/transferred.png'});
 assert.equal(await m.inputValue('#note'),'Access note');
 await m.tap('#prev');assert.equal(await m.inputValue('#note'),'Design 🎛\n藝術');
 await m.fill('#note','Phone edit');await m.reload();await m.waitForSelector('.node');
 console.log('mobile reload',await m.inputValue('#note'));
 const q=await start();
 await q.click('#share');
 await q.setInputFiles('#file',{name:'broken.json',mimeType:'application/json',buffer:Buffer.from('bad')});await q.waitForTimeout(100);console.log('bad import',await q.innerText('#feedback'));
 await q.setInputFiles('#file',{name:'workspace.json',mimeType:'application/json',buffer:fs.readFileSync(file)});
 await q.click('#confirm');await q.waitForTimeout(220);
 assert.equal(await q.inputValue('#note'),'Access note');console.log('import OK');
 await q.click('#clear');await q.click('#clear');assert.equal(await q.inputValue('#note'),'Access note');
 await q.selectOption('#engine select','circo');await q.waitForTimeout(150);
 await q.click('#raw input');await q.waitForSelector('#text');console.log('SVG raw', (await q.innerText('#text')).slice(0,52));
 await q.click('#raw input');
 for(const type of ['png','json','svg']){
 await q.selectOption('#format select',type);
 await q.waitForSelector('#download[href]');
 const [d]=await Promise.all([q.waitForEvent('download'),q.click('#download')]);console.log('download',d.suggestedFilename(),fs.statSync(await d.path()).size);
 }
 await q.evaluate(()=>GraphvizOnline.editor.setValue('digraph { a ->',-1));await q.waitForSelector('#error');console.log('invalid DOT',await q.innerText('#error'));
 await q.evaluate(d=>GraphvizOnline.editor.setValue(d.replace('label="Review"','label="Changed"'),-1),dot);await q.waitForSelector('#error',{state:'hidden'});
 await q.locator('[data-node="review_design"]').press('Enter');console.log('relabel',await q.innerText('#name'),await q.inputValue('#note'));
 for(const [name,r] of [['desktop',q],['mobile',m]]){
 let a=await r.evaluate(auditInterface);fs.writeFileSync('output/'+name+'-audit.json',JSON.stringify(a));console.log(name,'audit',JSON.stringify(a).slice(0,240));
 const axe=await new Axe({page:r}).analyze();console.log(name,'axe',axe.violations.map(v=>[v.id,v.nodes.slice(0,2).map(n=>n.target).join()]));
 for(const size of [2,{factor:2,includeRoot:false}]){
 await r.evaluate(enlargeText,size);
 console.log('enlarged',await r.evaluate(()=>[document.body.scrollWidth,innerWidth]));
 await r.evaluate(restoreText);
 }
 }
}).catch(e=>{console.error(e);process.exitCode=1})
