const {run}=require('./host.cjs'),fs=require('node:fs'),assert=require('node:assert/strict');
const A='SELECT name, email FROM people ORDER BY person_id;';
const B="-- 活動 | Café & tea\nSELECT title, capacity, fee_twd\nFROM workshops ORDER BY starts_on;\n";
const C="INSERT INTO people VALUES(900,'不執行','never@lantern.example');\nSELECT '尚未執行';";
const noteA="聯絡清單\n2 位 Alex Lin",noteB="本期費用\nNT$ & 課程",noteC="草稿\nDo not run.";
const update="UPDATE workshops SET fee_twd = fee_twd + 11 WHERE workshop_id=11;";
const verify="SELECT fee_twd, (SELECT count(*) FROM confirmed_roster) AS roster, (SELECT count(*) FROM people) AS participants FROM workshops WHERE workshop_id=11;";
run(async({page,url,sizes,browser})=>{
for(const [w] of sizes) {
 let p=await page(w), mobile=w<600;
 const loc=q=>p.locator(q);
 const use=async q=>{const el=typeof q==='string'?loc(q):q; if(mobile)await el.tap();else{await el.focus();await p.keyboard.press("Enter")}};
 const type=async(q,t)=>{if(mobile)await loc(q).tap();else await loc(q).focus();await p.keyboard.press('Control+a');await p.keyboard.insertText(t)};
 const editor=()=>loc('#editor').evaluate(e=>e.value);
 const check=async(sql,note)=>{assert.equal(await editor(),sql);if(note!==undefined)assert.equal(await loc('#note').inputValue(),note)};
 const runSQL=async()=>mobile?use('#execute'):p.keyboard.press('Control+Enter');
 const menu=async id=>{await use('#more');await use(id)};
 const list=async()=>{if(mobile)await use('#switch-query')};
 const choose=async name=>{await list();await use(loc('#query-list button').filter({hasText:name}).first())};
 const create=async name=>{await use(mobile?'#new-mobile':'#new-query');await type('#query-name',name);await use('#confirm')};
 const note=async text=>{if(!await loc('#note').isVisible())await use('#note-toggle');await type('#note',text)};
 const upload=async(file,id)=>{await use('#workspace');const picker=p.waitForEvent('filechooser');await use(id); await(await picker).setFiles(file)};
 const download=async (file,action)=>{const dl=p.waitForEvent('download');await action();const d=await dl;await d.saveAs(file);console.log('download',d.suggestedFilename())};
 const wait=async()=>{await p.waitForSelector('#saved:not(:empty)')};
 const signal=async(label)=>{console.log(w,label,await p.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth,document.querySelector('#status').innerText,document.querySelector('#editor').innerHTML.slice(0,120)]))};
 try{
 await p.goto(url+'/site/index.html');await wait();await signal('entry');
 if(!mobile){const picker=p.waitForEvent('filechooser');await p.keyboard.press('Control+o');await(await picker).setFiles('input/fixtures/workshop.sqlite')}
 else await upload('input/fixtures/workshop.'+(w===390?'sqlite':'sql'),'#toolbar > :first-child');
 await p.waitForSelector('#result table');await signal('opened original file');
 await type('#editor',A);await create('People');await note(noteA);await check(A,noteA);
 await create('Prices');await check(A,'');await type('#editor',B);await note(noteB);await check(B,noteB);
 await menu('#edit-name');await type('#query-name','Workshop fees');await use('#confirm');await check(B,noteB);
 await choose('People');await check(A,noteA);await signal('switched');
 await create('Unrun');await type('#editor',C);await note(noteC);await check(C,noteC);
 await menu('#remove');await use('#undo');await check(C,noteC);await signal('undo');
 await choose('Workshop fees');await check(B,noteB);
 await type('#editor',update+'\n'+C);
 await p.keyboard.press('Control+Home');await p.keyboard.press('Control+Shift+ArrowDown');
 console.log('selected',await p.evaluate(()=>getSelection().toString()));
 await runSQL();await signal('run selection');
 await check(update+'\n'+C,noteB);
 await type('#editor',B);await runSQL();await signal('run current');
 assert.match(await loc('#result').innerText(),/911/);
 await p.waitForTimeout(200);await p.screenshot({path:'output/active-'+w+'.png'});
 await choose('Unrun');await check(C,noteC);
 const ctx=p.context();await p.close();p=await ctx.newPage();p.setDefaultTimeout(4000);await p.goto(url+'/site/index.html');await wait();await check(C,noteC);await signal('reopened');
 await choose('Workshop fees');await check(B,noteB);
 await list();await type('#filter','People');if(mobile)await use('#close-queries');
 const json='output/handoff-'+w+'.json',sql='output/selected-'+w+'.sql';
 await download(sql,()=>menu('#get-sql'));assert.equal(fs.readFileSync(sql,'utf8'),B);
 await download(json,async()=>{await use('#workspace');await use('#export-workspace')});
 const doc=JSON.parse(fs.readFileSync(json,'utf8'));assert.deepEqual(doc.queries.map(q=>[q.name,q.sql,q.note]),[['People',A,noteA],['Workshop fees',B,noteB],['Unrun',C,noteC]]);assert.equal(doc.currentQueryId,doc.queries[1].id);
 await ctx.close();p=await page(w);await p.goto(url+'/site/');await wait();await upload(json,'#open-workspace');
 await p.waitForFunction(()=>document.querySelector('#db-name').innerText.startsWith('workshop.'));
 await signal('clean context');await check(B,noteB);
 await choose('Unrun');await check(C,noteC);
 await choose('People');await check(A,noteA);
 await type('#editor',verify);await runSQL();console.log('verified',await loc('#result').innerText());
 assert.match(await loc('#result').innerText(),/911\s+11\s+8/);
 await use('#show-tables');await use('[data-arg="people"]');assert.match(await loc('#result').innerText(),/person_id/);await check(verify,noteA);
 await upload({name:'broken.json',mimeType:'application/json',buffer:Buffer.from('{"queries":[]}')},'#open-workspace');
 await p.waitForSelector('#warning');await check(verify,noteA);await use('#dismiss');await signal('bad file kept edits');
 await p.reload();await wait();await check(verify,noteA);await use('#execute');assert.match(await loc('#result').innerText(),/911\s+11\s+8/);
 console.log(w,'PASS')
 }catch(err){console.log(w,'FAIL',err);await signal('failure');await p.screenshot({path:'output/failure-'+w+'.png'})}
 finally{await p.context().close()}
}
})
