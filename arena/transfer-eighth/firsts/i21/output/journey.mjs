import run from './browser.mjs'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
const tag=process.argv[2]||"test1";
const altered="BEGIN; UPDATE bookings SET paid_twd=1234 WHERE booking_id=101; CREATE VIEW v_peer AS SELECT COUNT(*) n, sum(paid_twd) total FROM confirmed_roster; COMMIT;";
const draftA="SELECT name, email FROM people ORDER BY person_id;\n\n-- 學員 Café  \n";
const draftB="SELECT * FROM v_peer;\nDELETE FROM people;";
const editedNote="現場核對　Ö\nAlex n. ≠ Alex r.\n保留尾端  ";
const draftC="  -- 紙燈籠 ✦ Inés O'Neil  \n\nSELECT * FROM confirmed_roster;\n";
const got=async(p,s)=>p.locator(s).innerText();
function ops(p,w){
 const k=p.keyboard,desk=w===1440,locator=s=>p.locator(s);
 const focus=async s=>{
   if(!desk){await locator(s).tap();return}
   for(let i=0;i<30;i++){
    if(await locator(s).evaluate(e=>document.activeElement===e))return;
    const ed=await p.evaluate(()=>document.activeElement.id==='editor');
    await k.press(ed?'Escape':'Tab');
   }
   throw Error('keyboard unreachable '+s+' from '+await p.evaluate(()=>document.activeElement?.outerHTML.slice(0,180)))
 };
 const hit=async s=>{await focus(s);if(desk)await k.press('Enter')};
 const replace=async(s,v)=>{await focus(s);await k.press("Control+a");await k.insertText(v)};
 const edit=async v=>{await replace('#editor',v);assert.equal(await sql(),v)};
 const sql=()=>p.evaluate(()=>app.ui.editor.value);
 const runSQL=async()=>{if(desk){await focus('#editor');await k.press('Control+Enter')}else await hit('#execute');};
 const ready=()=>p.waitForSelector('#save-state:not(:empty)');
 const rows=()=>got(p,'#result');
 const save=async(name,note)=>{
  await hit(desk?'#create':'#phone-create');
  await replace('#query-name',name); if(note)await replace('#new-note',note);
  await hit('#submit-name');
 };
 const choose=async i=>{if(!desk)await hit('#switcher');await hit('#queries button:nth-child('+i+')')};
 const more=async id=>{if(!desk)await hit('#more');await hit('#'+id)};
 const down=async(kind,path)=>{
   if(kind==='json')await hit('#workspace');
   const waiting=p.waitForEvent('download');
   if(kind==='json')await hit('#export');else await more('download-sql');
   const file=await waiting;
   console.log(w,'download',file.suggestedFilename());
   assert(file.suggestedFilename().endsWith('.'+kind));await file.saveAs(path);
   return readFile(path,'utf8');
 };
 const importFile=async path=>{
   await hit('#workspace');const picker=p.waitForEvent('filechooser');
   await hit('#import');await (await picker).setFiles(path);
   await p.locator('#db-name').filter({hasText:'workshop'}).waitFor();
 };
 return {k,locator,focus,hit,replace,edit,sql,runSQL,ready,rows,save,choose,more,down,importFile}
}
await run(async(create,url)=>{
const results=await Promise.allSettled([1440,390,320].map(async w=>{
 const desk=w===1440;
 let p=await create(w);
 try{
 const source=w===390?'sql':'sqlite';
 const file='workshop.'+source;
 const {k,hit,focus,replace,edit,sql,runSQL,ready,rows,save,choose,more,down}=ops(p,w);
 await p.goto(url+'index.html');await ready();
 console.log(w,'viewport + entry',await p.evaluate(()=>[innerWidth,innerHeight,devicePixelRatio,document.documentElement.scrollWidth,navigator.language,navigator.maxTouchPoints]));
 if(!desk)await hit('#workspace');
 const chooser=p.waitForEvent('filechooser');
 if(desk)await k.press('Control+o');else await hit('#toolbar button:first-child');
 await (await chooser).setFiles('site/fixtures/'+file);
 await p.waitForSelector('#result table');
 assert.match(await rows(),/Alex Lin/);
 console.log(w,'file opened',await got(p,'#db-name'));
 await edit(altered);await runSQL();
 assert.match(await got(p,'#status'),/0 rows/);
 await edit(draftA);await save('Roster',editedNote);assert.equal(await sql(),draftA);
 await save('Verify seats','testing view');
 assert.equal(await sql(),draftA);
 await edit(draftB);
 await more('rename');await replace('#query-name','Seat audit');await hit('#submit-name');
 await replace('#note','記得全名\nCheck two Alex records');
 if(desk){
 await focus('#editor');await k.press('Control+Home');await k.press('Shift+End');
 assert.equal(await p.evaluate(()=>getSelection().toString()),'SELECT * FROM v_peer;');
 await runSQL();console.log(w,'selection',await rows());assert.match(await rows(),/11\s+10334/);
 }
 await save('Never run','待交接');await edit(draftC);
 await choose(1);
 assert.equal(await sql(),draftA);assert.equal(await p.locator('#note').inputValue(),editedNote);
 await choose(2);assert.equal(await sql(),draftB);
 await more('remove');assert.equal(await sql(),draftC);
 await hit('#undo');assert.equal(await sql(),draftB);
 assert.equal(await p.locator('#note').inputValue(),'記得全名\nCheck two Alex records');
 console.log(w,'rename, switch, note, delete and undo pass');
 await choose(3);
 if(!desk)await hit('#switcher');
 await replace('#search','現場核對');
 assert.equal(await p.locator('#queries button').count(),1);
 if(!desk)await hit('#library-dialog .close');
 const path='output/'+tag+'-'+w+'.json';
 const payload=JSON.parse(await down('json',path));
 assert.equal(payload.queries.length,3);assert.equal(payload.queries[2].id,payload.currentId);
 assert.deepEqual(payload.queries.map(q=>q.sql),[draftA,draftB,draftC]);
 assert.equal(payload.queries[0].note,editedNote);assert.equal(payload.queries[1].name,'Seat audit');
 assert.equal(await down('sql','output/'+tag+'-'+w+'.sql'),draftC);
 console.log(w,'verified actual JSON, full scope and exact UTF-8 SQL');
 const ctx=p.context();await p.close();p=await ctx.newPage();p.setDefaultTimeout(4000);
 let check=ops(p,w);await p.goto(url+'index.html');await check.ready();assert.equal(await check.sql(),draftC);
 assert.equal(await got(p,'#db-name'),file);assert.equal(await got(p,'#result'),'');
 await check.runSQL();assert.match(await check.rows(),/1234/);assert.match(await check.rows(),/Alex Lin/);
 console.log(w,'cold return and committed changes OK');
 await ctx.close();
 p=await create(w);check=ops(p,w);await p.goto(url);await check.ready();
 await check.importFile(path);
 assert.equal(await check.sql(),draftC);assert.equal(await got(p,'#result'),'');
 if(desk)await check.k.press('Control+/');else await check.hit('#show-tables');
 await check.hit('[data-arg="bookings"]');assert.match(await check.rows(),/paid_twd/);
 if(w===320)await p.screenshot({path:'output/'+tag+'-schema.png'});
 await check.choose(1);assert.equal(await check.sql(),draftA);assert.equal(await p.locator('#note').inputValue(),editedNote);
 await check.runSQL();assert.match(await got(p,'#status'),/8 rows/);
 await check.choose(2);assert.equal(await check.sql(),draftB);
 await check.edit("SELECT n, total, (SELECT paid_twd FROM bookings WHERE booking_id=101) AS first_payment FROM v_peer");
 await check.runSQL();assert.match(await check.rows(),/1234/);
 console.log(w,'fresh import, original rows, native schema + query',await check.rows());
 await p.reload();await check.ready();assert.match(await check.sql(),/first_payment/);
 if(w===320||desk)await p.screenshot({path:'output/'+tag+'-'+w+'-return.png'});
 if(desk){
 const path2='output/'+tag+'-second.json';
 await check.down('json',path2);await p.context().close();
 p=await create(w);check=ops(p,w);await p.goto(url);await check.ready();await check.importFile(path2);
 await check.runSQL();assert.match(await check.rows(),/1234/);console.log(w,'second transfer OK');
 }
 await p.context().close();
 }catch(e){console.log(w,'FAILED',e.message,await p.evaluate(()=>[document.activeElement?.id,document.querySelector('#status')?.innerText,document.querySelector('#save-state')?.innerText,document.querySelector('dialog[open]')?.id]));await p.screenshot({path:'output/'+tag+'-'+w+'-failure.png'});throw e}
}));
for(const r of results)if(r.status==='rejected'){console.error(r.reason);process.exitCode=1}
})
