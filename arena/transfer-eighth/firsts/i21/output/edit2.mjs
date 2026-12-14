import run from './browser.mjs'
await run(async (get,url)=>{
let p=await get(1440);await p.goto(url);await p.waitForSelector('.ready');let e=p.locator('#editor'),k=p.keyboard;
await p.evaluate(()=>{app.ui.editor.setAttribute("contenteditable","plaintext-only")});
for(let str of ["  Hi  \n\n世界  \n","select 'a';\nselect 'b';\n",""]){
 await e.evaluate((e,v)=>e.textContent=v,str);
 await k.press('Control+End');
 console.log('assign',await e.evaluate(e=>[e.contentEditable,e.innerText,e.textContent,e.innerHTML,getSelection().anchorOffset]));
 await k.press('Control+a'); await k.insertText(str);
 console.log('insert',await e.evaluate(e=>[e.contentEditable,e.innerText,e.textContent,e.innerHTML,getSelection().anchorOffset]));
 await k.press('Enter');
 console.log('enter',await e.evaluate(e=>[e.contentEditable,e.innerText,e.textContent,e.innerHTML,getSelection().anchorOffset]));
}
console.log(await p.evaluate(async()=>{const m=(await import('./js/sqlite/manager.js')).default;let db=await m.init('empty',{type:'empty'});let s=[];for(let query of ['select 1','create table t(a)','BEGIN;INSERT INTO t VALUES (1);','COMMIT;']){db.execute(query);let c=db.capi;try{s.push([db.db.selectValue('pragma page_count'),c.sqlite3_get_autocommit(db.db.pointer),c.sqlite3_js_db_export(db.db.pointer).length]);}catch(e){s.push(String(e))}}return s}))
})
