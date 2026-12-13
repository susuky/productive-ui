const fs=require('fs'),assert=require('assert/strict');
require('./browser.cjs')(async(page,url,dot)=>{
 const p=await page(1340,800);
 const get=async(p,id)=>p.locator('#'+id).textContent();
 const start=async(p,link=url)=>{await p.goto(link);await p.waitForSelector('#review .node');await p.waitForTimeout(120)};
 const exportFile=async(p,name)=>{await p.click('#workspace');const wait=p.waitForEvent('download');await p.click('#export');const file=await wait;const path='output/'+name+'.json';await file.saveAs(path);await p.keyboard.press('Escape');return JSON.parse(fs.readFileSync(path,'utf8'))};
 const openFile=async(p,name)=>{await p.click('#workspace');await p.setInputFiles('#file','output/'+name+'.json');await p.click('#replace');await p.waitForTimeout(150)};
 const original='設計 👋\nexact  lines\n',access='Access only';
 await start(p);
 console.log('baseline',await get(p,'nodeId'),await p.evaluate(()=>GraphvizOnline.editor.getValue().length),dot.length);
 await p.fill('#note',original);await p.click('#review #node5');assert.equal(await get(p,'nodeId'),'review_access');
 await p.fill('#note',access);await p.click('#clear');await p.click('#undo');assert.equal(await p.inputValue('#note'),access);
 await p.click('#back');assert.equal(await p.inputValue('#note'),original);console.log('notes and undo pass');
 await p.click('#all');await p.click('#outgoing');console.log('trace',await get(p,'before'),await get(p,'after'));
 await p.click('#direct');await p.click('#after button');assert.equal(await get(p,'nodeId'),'print_queue');
 await p.click('#plus');await p.waitForTimeout(200);await p.click('#share');const shared=await p.inputValue('#shareurl');await p.click('#plain');const legacy=await p.inputValue('#shareurl');await p.keyboard.press('Escape');
 const a=await exportFile(p,'first');console.log('export',a);assert.equal(a.dot,dot);assert.equal(a.notes.review_design,original);
 await p.reload();await p.waitForSelector('#node3');assert.equal(await get(p,'nodeId'),'print_queue');console.log('reload pass');
 const q=await page(390,680);await start(q);await openFile(q,'first');await q.screenshot({path:'output/received.png'});const b=await exportFile(q,'second');
 assert.deepEqual(b.notes,a.notes);assert.equal(b.selected,a.selected);assert.equal(b.dot,a.dot);console.log('transfer',a.camera,b.camera);
 await q.tap('#notes');await q.tap('#results button:first-child');assert.equal(await q.inputValue('#note'),original);
 await q.fill('#note','Updated');await exportFile(q,'edited');
 const r=await page(320,568);await start(r,shared);assert.equal(await get(r,'nodeId'),'print_queue');await r.tap('#notes');assert.equal(await r.locator('#results button').count(),2);await r.keyboard.press('Escape');console.log('workspace URL pass');
 await openFile(r,'edited');assert.equal(await r.inputValue('#note'),'Updated');console.log('return pass');
 const s=await page();await start(s,legacy);assert.equal(await get(s,'count'),'0');console.log('legacy pass');
 await p.click('#fit');await p.waitForTimeout(250);await p.screenshot({path:'output/fit.png'});await p.click('#review #node5');await p.selectOption('#engine select','circo');await p.waitForTimeout(100);assert.equal(await p.inputValue('#note'),access);console.log('layout pass');
 await p.check('#raw input');await p.waitForSelector('#text');await p.uncheck('#raw input');
 for(const format of ['json','xdot','plain','ps','png','svg']){
 await p.selectOption('#format select',format);await p.waitForSelector('#download[href]');const file=p.waitForEvent('download');await p.click('#download');const f=await file;await f.saveAs('output/'+f.suggestedFilename());console.log(f.suggestedFilename(),fs.statSync('output/'+f.suggestedFilename()).size)
 }
 await p.evaluate(()=>GraphvizOnline.editor.setValue('digraph {'));await p.waitForSelector('#error:visible');await p.evaluate(d=>GraphvizOnline.editor.setValue(d.replace('label="Review"','label="Renamed"')),dot);await p.waitForSelector('#error[hidden]',{state:'attached'});await p.click('#review #node3');assert.equal(await p.inputValue('#note'),original);console.log('recovery pass');
})
