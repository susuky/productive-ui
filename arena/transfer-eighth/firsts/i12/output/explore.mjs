import {run,dims} from './harness.mjs';
await run(async open=>{
 const p=await open(dims[0]);
 console.log('DB',await p.evaluate(async()=>{
 const manager=(await import('./js/sqlite/manager.js')).default;
 const {DatabasePath}=await import('./js/db-path.js');
 const d=await manager.init('empty',new DatabasePath(''));
 const s=()=>{try{return[d.capi.sqlite3_get_autocommit(d.db.pointer),d.capi.sqlite3_js_db_export(d.db.pointer).length,d.db.selectValue("pragma page_count")]}catch(e){return e.toString()}};
 const z=[s()];d.execute("create table a(x);");z.push(s());d.execute("begin;insert into a values(2);");z.push(s());d.execute("commit;");z.push(s());return z
 }));
 const editor=p.locator('#editor');await editor.evaluate(e=>{e.contentEditable="plaintext-only";e.value="";e.focus()});
 const log=async()=>console.log(await editor.evaluate(e=>({html:e.innerHTML,text:e.textContent,innerText:e.innerText})));
 await p.keyboard.insertText("\nselect '<sql>' as a,\n  2;\n\n");await log();
 await p.keyboard.press('Enter');await log();await p.keyboard.type("  where");await log();
 await editor.fill("select 2;\nselect 3;\n");await log();
});
