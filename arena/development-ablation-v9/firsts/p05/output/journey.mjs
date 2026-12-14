import {run,sql} from './browser.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const key=process.argv[2]||'walk1';
await run('site',async page=>{
 await Promise.all([[320,480],[390,640],[1440,900]].map(async ([w,h])=>{
 const p=await page(w,h);const prefix=key+'-'+w;
 const snap=name=>p.snap(prefix+'-'+name);
 const phone=w<750, hit=async(s)=>{
    if(phone)return p.hit(s);
    await p.focus(s);return p.keyboard.press('Enter');
 };
 const runSql=async q=>{
   await p.fill('#editor',q);
   if(phone)await hit('#execute');else await p.keyboard.press('Control+Enter');
 };
 const read=s=>p.locator(s).innerText();
 const editor=()=>p.locator('#editor').evaluate(e=>e.value);
 const open=async()=>{if(phone)await hit('#browse')};
 const save=async(name,note)=>{await hit('#save-query');await p.fill('#query-name',name);await p.fill('#query-note',note);await hit('#submit-query');await p.ready()};
 const download=async(button,name)=>{
    const [d]=await Promise.all([p.waitForEvent('download'),hit(button)]);
    const dest='output/'+prefix+'-'+name;
    await d.saveAs(dest);console.log(prefix,d.suggestedFilename());
    return fs.readFileSync(dest,'utf8')
 };
 try{
   await p.load(w===390?'play/':'');await snap('empty');
   const [chooser]=await Promise.all([p.waitForEvent('filechooser'),hit('[data-action="openFile"]')]);
   await chooser.setFiles('input/product/fixtures/workshop.sqlite');
   await p.waitForSelector('#result td');await snap('people');
   await runSql(sql);assert.match(await read('#result'),/alex.r@/);await save('Woodcut · workshop 11','Check both Alex Lin bookings before emailing the list.');
   await snap('working');console.log(prefix,'opened DB / 5 rows',await p.locator('#result').boundingBox());
   if(phone)await p.locator('#expand').tap({position:{x:3,y:7}});else await hit('#expand');
   await snap('reading');
   assert.equal(await p.locator('#expand').getAttribute('aria-expanded'),'true');
   if(phone)assert.equal(await p.locator('#result').evaluate(el=>el.scrollWidth-el.clientWidth),0);
   const top=await p.locator('#result tbody tr').nth(1).innerText();
   assert.match(top,/alex.r@/);await hit('#switch-view');await snap('other');await hit('#switch-view');
   if(phone)await hit('#expand');else {await p.focus('#result');await p.keyboard.press('Escape')};
   assert.equal(await editor(),sql);
   await hit('#show-tables');await hit('[data-arg="bookings"]');assert.match(await read('#result'),/paid_twd/);await snap('schema');
   await hit('#status [data-action="showTables"]');
   await save('Woodcut · workshop 12','Clay · check café');
   await runSql('SELECT typo FROM bookings');await snap('error');assert.match(await read('#status'),/typo/);
   const clay=sql.replace('= 11','= 12'); await runSql(clay);await snap('corrected');assert.match(await read('#result'),/Café glaze/);
   await open();await p.fill('#filter','Alex');await snap('filter');assert.equal(await p.locator('.draft').count(),1);await hit('.draft');
   assert.equal(await editor(),sql);await open();await p.fill('#filter','');await hit('.draft:last-child');
   assert.equal(await editor(),clay);
   await hit('#edit-query');await hit('#remove-query');await snap('undo');await hit('#undo-remove');assert.equal(await editor(),clay);
   await p.ready();await p.reload();await p.ready();assert.equal(await editor(),clay);assert.equal(await read('#result'),"");await snap('restored');
   await runSql(clay);assert.equal(await read('#current-note'),'Clay · check café');
   const file=await download('#download','current.sql');assert.equal(file,clay);
   await hit('#workspace');await snap('files');const ws=JSON.parse(await download('#export-workspace','work.json'));
   assert.equal(ws.queries.length,2);assert.equal(ws.queries[0].sql,sql);assert.equal(ws.queries[1].sql,clay);
   assert.equal(ws.currentQueryId,ws.queries[1].id);assert.ok(ws.database.base64.length>25000);
   const c=await page(w,h);await c.load('play/');
   await c.hit('#workspace');await c.locator('#json-file').setInputFiles('output/'+prefix+'-work.json');
   await c.waitForFunction(()=>document.querySelector('#current-name').textContent.includes('12'));await c.ready();
   assert.equal(await c.locator('#editor').evaluate(e=>e.value),clay);await c.hit('#execute');assert.match(await c.locator('#result').innerText(),/Café glaze/);
   console.log(prefix,'query switch; undo; reload; .sql; .json; fresh import good');
   await p.evaluate(()=>{const tx=IDBDatabase.prototype.transaction;IDBDatabase.prototype.transaction=function(...a){IDBDatabase.prototype.transaction=tx;throw new Error('write failure')}});
   await hit('#save-query');await p.fill('#query-name','Retry');await hit('#submit-query');
   await p.waitForSelector('#feedback');await snap('failed-write');await hit('#retry');await p.ready();await p.reload();await p.ready();assert.equal(await read('#current-name'),'Retry');
   console.log(prefix,'retry persisted');
   await runSql("begin; update bookings set paid_twd=777 where booking_id=101; select paid_twd from bookings where booking_id=101");
   await p.waitForFunction(()=>document.querySelector('#persistence').textContent.includes('Transaction open')); assert.match(await read('#persistence'),/Transaction open/);await runSql('rollback; select paid_twd from bookings where booking_id=101');assert.match(await read('#result'),/900/);
   await runSql("select '中文 café 33' as \"a&b\", null as missing, '' as empty, 'NULL' as literal");
   await snap('literals');
   await p.fill('#editor','select 54321, 17423');
   await p.locator('#editor').evaluate(e=>window.getSelection().setBaseAndExtent(e.firstChild,0,e.firstChild,12));
   if(phone)await hit('#execute');else await p.keyboard.press('Control+Enter');
   assert.match(await read('#result'),/54321/);assert.doesNotMatch(await read('#result'),/17423/);
   await p.ready();await p.reload();await p.ready();
   assert.equal(await p.evaluate(()=>getSelection().toString()),'select 54321');
   console.log(prefix,'transaction rollback, selection, caret restore good');
   await p.emulateMedia({colorScheme:'dark'});await runSql(sql);await snap('dark');
   console.log(prefix,'PASS')
 }catch(e){console.error(prefix,'FAIL',e.stack);await snap('failed');process.exitCode=1}
 }))
})
