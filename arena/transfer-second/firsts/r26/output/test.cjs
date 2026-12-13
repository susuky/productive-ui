const fs=require('fs'),assert=require('node:assert/strict');
const orig=fs.readFileSync('input/exhibit.dot','utf8');
require('./browser.cjs')('site',async (b,url)=>{
 const pages=[];
 async function open(path=url,w=1320,h=800){
   const c=await b.newContext({viewport:{width:w,height:h},hasTouch:w<600,acceptDownloads:true});
   const p=await c.newPage();p.setDefaultTimeout(2300);p.on('pageerror',e=>console.log('PAGE:',e.message));await p.goto(path);await p.waitForTimeout(480);pages.push(p);return p
 }
 const p=await open();
 const select=async (page,id)=>{await page.locator('#pick').selectOption(await page.locator('#pick option').evaluateAll((rows,id)=>rows.find(o=>o.nodeID===id).value,id))};
 const value=page=>page.locator('#note').inputValue();
 const id=page=>page.locator('#nodeid').textContent();
 const src=page=>page.evaluate(()=>GraphvizOnline.editor.getValue());
 const save=async(page,v)=>{await page.fill('#note',v);await page.click('#save')};
 const download=async(page,el,f)=>{const dl=page.waitForEvent('download');await page.click(el);const d=await dl;await d.saveAs('output/'+f);console.log('file',d.suggestedFilename(),fs.statSync('output/'+f).size)};
 let passed=0,failed=0;
 async function step(s,f){try{await f();passed++;console.log('PASS',s)}catch(e){failed++;console.log('FAIL',s,e.message.slice(0,350))}}
 const A='Approve 設計\n“首刷” <A>&',B='Audit access.';
 await step('exhibit',async()=>{
   assert.equal(await src(p),orig);assert.equal(await id(p),'review_design');
   assert.equal(await p.locator('#up button').count(),2);
   assert.equal(await p.locator('#down button').count(),1);
   console.log('edges',await p.locator('.edge').evaluateAll(gs=>gs.map(g=>[g.id,g.querySelector('title').textContent,g.dataset.flow])));
   assert.deepEqual(await p.locator('.edge[data-flow=in] title').allTextContents(),['draft->review_design','print_queue->review_design'])
 });
 await step('distinct notes',async()=>{
   await save(p,A);await p.click('#node5 text');assert.equal(await id(p),'review_access');assert.equal(await value(p),'');await save(p,B);
   await p.locator('#node3').press('Enter');assert.equal(await value(p),A);
   await p.click('#remove');assert.equal(await value(p),'');await p.click('#undo');assert.equal(await value(p),A);
   await p.fill('#note','unfinished');await p.click('#down button');assert.equal(await id(p),'print_queue');await p.click('#back');assert.equal(await value(p),'unfinished');await p.click('#undo');assert.equal(await value(p),A)
 });
 await step('loop',async()=>{
   await select(p,'review_design');await p.check('#deep');assert.equal(await p.locator('#up button').count(),3);assert.equal(await p.locator('#down button').count(),4);
   await p.selectOption('#trace','in');await p.selectOption('#engine select','circo');await p.waitForTimeout(300);assert.equal(await value(p),A);
   await p.click('#plus');await p.click('#center');await p.waitForTimeout(230)
 });
 let link,data;
 await step('share link',async()=>{
   await p.click('#share');link=await p.inputValue('#shareurl');await download(p,'#export','project.json');data=JSON.parse(fs.readFileSync('output/project.json'));
   assert.equal(data.dot,orig);assert.deepEqual(new Map(data.notes),new Map([['review_design',A],['review_access',B]]));
   await p.keyboard.press('Escape');
   const q=await open(link,390,740);assert.equal(await value(q),A);assert.equal(await id(q),'review_design');assert.equal(await q.inputValue('#engine select'),'circo');
   assert.ok(await q.isChecked('#deep'));assert.equal(await q.inputValue('#trace'),'in');
   await q.screenshot({path:'output/shared.png'});
   console.log('view',data.view,await q.evaluate(()=>JSON.parse(LZString.decompressFromEncodedURIComponent(location.hash.slice(9))).view));
   await select(q,'review_access');assert.equal(await value(q),B);
   await q.reload();await q.waitForTimeout(550);assert.equal(await value(q),B);
 });
 await step('file import',async()=>{
   const q=await open();await q.click('#import');await q.setInputFiles('#file',{name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{}')});await q.waitForTimeout(100);
   assert.ok(await q.locator('#notice').textContent());assert.equal(await src(q),orig);
   await q.setInputFiles('#file','output/project.json');await q.waitForTimeout(300);
   assert.equal(await value(q),A);assert.equal(await src(q),orig);
   await select(q,'review_access');assert.equal(await value(q),B);
   await q.goBack();await q.waitForTimeout(300);assert.equal(await value(q),'');
 });
 await step('change DOT',async()=>{
   await p.keyboard.press('Escape');await p.selectOption('#engine select','dot');await select(p,'review_design');
   async function update(s){await p.evaluate(s=>GraphvizOnline.editor.session.setValue(s),s);await p.waitForTimeout(490)}
   await update(orig.replace('"Review"','"Changed"'));assert.equal(await value(p),A);assert.equal(await p.locator('#label').innerText(),'Changed');
   await update('digraph {');assert.ok(await p.isVisible('#error'));await update(orig.replaceAll('review_design','print2'));assert.equal(await p.innerText('#label'),'Missing node');assert.equal(await value(p),A);
   await select(p,'print2');assert.equal(await value(p),'');await update(orig);await select(p,'review_design');assert.equal(await value(p),A)
 });
 await step('download formats',async()=>{
   await p.uncheck('#deep');await p.check('#raw input');assert.ok((await p.innerText('#text')).includes('<svg'));await p.uncheck('#raw input');
   for(const fmt of ['svg','png','json','xdot','ps','plain']){
     await p.selectOption('#format select',fmt);await p.waitForTimeout(250);await download(p,'#download','graph.'+fmt);
     if(fmt==='svg'){const t=fs.readFileSync('output/graph.svg','utf8');assert.ok(t.includes('review_design')&&!t.includes('class="marker"'))}
     if(fmt==='png')assert.equal(fs.readFileSync('output/graph.png').toString('ascii',1,4),'PNG');
   }
   await p.selectOption('#format select','svg');assert.equal(await value(p),A)
 });
 await step('touch',async()=>{
   const q=await open(url,320,568);await q.tap('#node3 text');await q.tap('#down button');assert.equal(await id(q),'print_queue');
   await q.tap('#up button');assert.equal(await id(q),'review_design');await q.fill('#note','Mobile');await q.tap('#save');await q.tap('#toggle-btn');assert.ok(await q.isVisible('#editor'));await q.tap('#toggle-btn');await q.reload();await q.waitForTimeout(520);assert.equal(await value(q),'Mobile');
 });
 await step('raw and legacy',async()=>{
   const alt='digraph T { "p q" -> b; b -> c; }';
   const q=await open(url+'?raw='+encodeURIComponent(alt)+'&engine=fdp');assert.equal(await src(q),alt);assert.equal(await q.locator('.node').count(),3);
   const t=await open(url+'?compressed='+await q.evaluate(s=>LZString.compressToEncodedURIComponent(s),alt));assert.equal(await src(t),alt);
   const r=await open(url+'?presentation=hide-options#'+encodeURIComponent(alt));assert.equal(await src(r),alt);assert.ok(!await r.isVisible('#options'));assert.ok(!await r.isVisible('#editor'));
 });
 console.log({passed,failed})
})
