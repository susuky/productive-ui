import {run,fixtures,shot,dims} from './harness.mjs';
import {readFile,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const phase=process.argv[2]||'trial';
const people="SELECT name, email\nFROM people\nORDER BY person_id;";
const data="UPDATE bookings SET paid_twd=919 WHERE booking_id=101;";
const sideEffect="INSERT INTO bookings VALUES (202,8,15,'2026-12-14','confirmed',400,'請保留');";
const report="SELECT title, name, paid_twd FROM confirmed_roster WHERE person_id=2 AND workshop_id=11;";
const names=["People · contact list","Workshop totals","Bookings · 待核對"];
const notes=["Two people named Alex Lin.\nCompare emails.", "Set fee after approval.\n確認座位", "Unrun insert\nO'Neil · +1"];
const alt="\n-- 預約 <name> \n"+sideEffect+"\n";
await run(async (open,url)=>{
 await Promise.allSettled(dims.map(async (size,idx)=>{
  const width=size[0],phone=idx>0;
  let p;
  const log=(...a)=>console.log(width,...a);
  const btn=async (selector,keyboard=false)=>{
   const elem=typeof selector==='string'?p.locator(selector):selector;
   if(phone)await elem.tap();
   else if(keyboard){await elem.focus();await p.keyboard.press("Enter")}
   else await elem.click();
  };
  const sql=async text=>{
   const edit=p.locator("#editor");
   if(phone)await edit.tap();
   await edit.fill(text);
   assert.equal(await edit.evaluate(e=>e.value),text,"editor retains full text");
  };
  const editorText=()=>p.locator("#editor").evaluate(e=>e.value);
  const result=()=>p.locator('#result').innerText();
  const switchTo=async (name)=>{
   if(phone)await btn('#switcher');
   await btn(p.locator('#query-list button').filter({hasText:name}),true);
  };
  const assign=async (name,note)=>{
   await p.locator('#query-name').fill(name);await p.locator('#query-note').fill(note);
   if(phone)await btn('#commit');else{await p.keyboard.press('Tab');await p.keyboard.press('Tab');await p.keyboard.press('Enter')}
   await p.locator('#details').waitFor({state:"hidden"});
   assert.equal(await p.locator('#rename span').textContent(),name);
  };
  const download=async (selector,filename)=>{
   const file=p.waitForEvent("download");await btn(selector,true);
   const dl=await file;await dl.saveAs("output/"+filename);
   log('Downloaded',dl.suggestedFilename());
   return readFile("output/"+filename,'utf8');
  };
  const load=async(path,expectName)=>{
   await btn('#workspace',true);
   const chooser=p.waitForEvent("filechooser");await btn('#import',true);await (await chooser).setFiles(path);
   await p.locator('#tools').waitFor({state:'hidden'});
   assert.equal(await p.locator('#rename span').textContent(),expectName);
  };
  const snap=async name=>shot(p,phase+'-'+width+'-'+name);
  try{
   p=await open(size,idx===1?"#fixtures/workshop.sql":"");
   if(idx!==1){
    const chooser=p.waitForEvent('filechooser');
    if(phone){await btn('#workspace');await btn('#open-mobile')}
    else await p.keyboard.press('Control+o');
    await (await chooser).setFiles(fixtures('sqlite'));await p.getByText('workshop.sqlite',{exact:true}).waitFor();
   }
   assert.match(await result(),/Alex Lin/);
   log("Loaded fixture");
   await btn('#show-tables',true);await btn(p.locator('#result button').filter({hasText:'bookings'}),true);
   assert.match(await result(),/paid_twd/);
   await sql(people);
   await btn('#save-query',true);
   if(idx===2)await snap("form");
   await assign(names[0],notes[0]);
   assert.match(await result(),/paid_twd/);
   await btn('#execute',true);assert.match(await result(),/alex.r@lantern.example/);
   await sql(data);
   await btn('#save-query',true);await assign(names[1],notes[1]);
   assert.equal(await editorText(),data);assert.equal(await result(),"");
   await switchTo(names[0]);assert.equal(await editorText(),people);
   await switchTo(names[1]);assert.equal(await editorText(),data);
   await btn('#execute');assert.match(await p.locator('#status').innerText(),/0 rows/);
   log("Saved, switched, preserved prior draft and ran UPDATE");
   await sql(alt);await btn('#save-query',true);await assign("Dangerous work",notes[2]);
   await btn('#rename',true);await assign(names[2],notes[2]+"\n新行");
   assert.equal(await editorText(),alt);
   await btn('#more',true);await btn('#remove',true);
   assert.equal(await editorText(),data);
   if(idx===2)await snap("removed");
   await btn('#undo',true);
   assert.equal(await editorText(),alt);assert.equal(await p.locator('#note span').textContent(),notes[2]+"\n新行");
   log("Unrun SQL / note / rename / remove / undo ok");
   const amended=alt+"-- Unexecuted draft ✓\n";
   await sql(amended);
   await switchTo(names[1]);await sql(report);await switchTo(names[2]);
   assert.equal(await editorText(),amended);
   if(phone)await btn('#more');
   const sqlName=phase+'-single-'+width+'.sql';
   assert.equal(await download(phone?'#export-query':'#download-sql',sqlName),amended);
   await p.reload();await p.waitForSelector('#db-name.ready');
   assert.equal(await editorText(),amended);
   assert.equal(await result(),"");
   if(idx===2){await btn('#switcher');await snap('switch');await btn('#picker [data-close]')}
   await switchTo(names[0]);await btn('#execute',true);
   assert.match(await result(),/alex.n/);
   await snap('people');
   await switchTo(names[2]);
   const name=phase+'-all-'+width+'.json';
   await btn('#workspace',true);
   if(idx===1)await snap('workspace');
   const document=JSON.parse(await download('#export',name));
   assert.equal(document.queries.length,3);
   assert.deepEqual(document.queries.map(q=>q.sql),[people,report,amended]);
   assert.deepEqual(document.queries.map(q=>q.name),names);
   assert.deepEqual(document.queries.map(q=>q.note),[notes[0],notes[1],notes[2]+"\n新行"]);
   assert.equal(document.currentId,document.queries.at(-1).id);
   log("Local reopen + full JSON and UTF-8 SQL ok");
   const c=p.context();
   await p.close();p=await c.newPage();await p.goto(url+"index.html");p.setDefaultTimeout(3500);
   await p.locator("#db-name.ready").waitFor();assert.equal(await editorText(),amended);
   await c.close();
   p=await open(size);await load("output/"+name,names[2]);
   assert.equal(await editorText(),amended);
   await switchTo(names[1]);assert.equal(await editorText(),report);
   await btn('#execute',true);
   assert.match(await result(),/919/);
   const check="SELECT count(*) FROM bookings WHERE booking_id=202";
   await sql(check);await btn('#execute');
   assert.equal(await p.locator('#result td').innerText(),'0');
   const multi="SELECT 42;\n"+sideEffect;
   await sql(multi);await p.locator('#editor').focus();
   await p.keyboard.press("Control+Home");await p.keyboard.press('Shift+End');
   await p.keyboard.press('Control+Enter');
   assert.equal(await p.locator('#result td').innerText(),'42');
   assert.equal(await editorText(),multi);
   await switchTo(names[0]);await switchTo(names[1]);
   if(!phone)assert.equal(await p.evaluate(()=>window.getSelection().toString()),'SELECT 42;');
   await sql("UPDATE bookings SET paid_twd=925 WHERE booking_id=101;");
   await btn('#execute');await sql(report);
   await btn('#workspace');const roundtrip=phase+'-round-'+width+'.json';
   await download('#export',roundtrip);
   await p.context().close();
   p=await open(size);await load("output/"+roundtrip,names[1]);await btn('#execute');
   assert.match(await result(),/925/);
   await switchTo(names[2]);assert.equal(await editorText(),amended);
   await switchTo(names[0]);assert.equal(await editorText(),people);
   log("PASS: cold import, view, no automatic INSERT, selection and second handoff");
  } catch(error){
   log("FAIL",error.stack);
   if(p&&!p.isClosed()){
    await snap("failure");log(await p.locator("body").innerText());
   }
   process.exitCode=1;
  }
 }));
});
