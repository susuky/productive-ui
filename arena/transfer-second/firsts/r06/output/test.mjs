import {chromium} from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import {auditInterface} from '../guide/scripts/audit-interface.mjs';
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const b=await chromium.launch({args:['--disable-gpu']});
let p;
async function next(width=1360,height=860){
 let ctx=await b.newContext({viewport:{width,height},hasTouch:true});
 p=await ctx.newPage();p.setDefaultTimeout(2400);p.on('pageerror',e=>console.log('error',e));await p.goto('http://127.0.0.1:38606/');await p.evaluate(()=>document.fonts.ready)
}
const tap=s=>p.locator(s).first().tap(),cmd=c=>tap('[data-cmd="'+c+'"]:visible'),edit=id=>tap('.edit[data-id="'+id+'"]');
const data=()=>p.evaluate(()=>work);
async function download(c,file){
 let promise=p.waitForEvent('download');await cmd(c);let d=await promise;await d.saveAs('output/'+file)
}
async function check(name){
 const audit=await p.evaluate(auditInterface);fs.writeFileSync('output/'+name+'.json',JSON.stringify(audit,null,2));
 const axe=await new AxeBuilder({page:p}).analyze();
 console.log(name,'axe',axe.violations.map(v=>[v.id,v.nodes.length,v.nodes[0].target])); 
 for(const factor of [2,{factor:2,includeRoot:false}]){
 await p.evaluate(enlargeText,factor);console.log(name,'200%',await p.evaluate(()=>[innerWidth,document.body.scrollWidth,document.documentElement.scrollWidth]));await p.evaluate(restoreText)
 }
}
try{
 await next();
 const base=await data();
 assert.equal(base.rows['E50-S004'].lane,3);assert.equal(base.rows['E50-S004'].heat,2);
 assert.equal(base.rows['E50-S012'].lane,6);assert.equal(base.rows['E100-S014'].lane,4);
 await cmd('find');await p.fill('#query','ava chen');assert.equal(await p.locator('#results button').count(),3);
 await tap('#results [data-id="E50-S007"]');await p.fill('#clock','00:70.99');await tap('button[type=submit]');assert.ok(await p.textContent('#error'));
 await p.fill('#clock','00:28.09');await p.keyboard.press('Enter');
 const after=await data();assert.equal(after.rows['E50-S007'].time,'00:28.09');assert.equal(after.rows['E50-S007'].lane,5);
 assert.deepEqual(after.rows['E50-S001'],base.rows['E50-S001']);
 assert.deepEqual(after.rows['E100-S001'],base.rows['E100-S001']);
 console.log('PASS seeding, both Avas, events, keyboard and invalid seconds');
 await cmd('reseed');await cmd('confirm');assert.equal((await data()).rows['E50-S007'].lane,3);
 await cmd('undo');assert.deepEqual((await data()).rows,after.rows);
 await tap('.swap[data-id="E50-S007"]');await tap('[data-h="2"][data-l="1"]');assert.equal((await data()).rows['E50-S008'].lane,5);
 await cmd('undo');assert.deepEqual((await data()).rows,after.rows);
 await p.reload();await cmd('redo');assert.equal((await data()).rows['E50-S008'].lane,5);
 await cmd('undo');
 console.log('PASS reseed, swap, undo, reload redo');
 await edit('E50-S001');await cmd('scratch');assert.equal(await p.locator('.empty').count(),1);
 await tap('.swap[data-id="E50-S012"]');await tap('[data-h="2"][data-l="5"]');
 assert.equal((await data()).rows['E50-S012'].lane,5);
 await edit('E50-S012');await p.fill('#clock','00:38.');await p.reload();assert.equal(await p.inputValue('#clock'),'00:38.');await cmd('close');
 await cmd('files');await download('export','meet.json');await download('csv','assign.csv');await cmd('close');
 let exported=JSON.parse(fs.readFileSync('output/meet.json','utf8'));assert.deepEqual(exported.work,await data());assert.equal(exported.original.entries.length,20);
 await p.pdf({path:'output/print.pdf',format:'A4'});
 console.log('PASS scratch, vacancy move, reload draft, downloads, PDF generated');
 await next(320,568);await cmd('files');await p.setInputFiles('#upload','output/meet.json');await tap('#replace');
 assert.deepEqual(await data(),exported.work);await p.reload();assert.deepEqual(await data(),exported.work);
 await edit('E50-S012');assert.equal(await p.inputValue('#clock'),'00:38.');
 await p.screenshot({path:'output/edit.png'});await p.fill('#clock','00:38.07');await tap('button[type=submit]');
 await cmd('files');await download('export','second.json');
 await next(390,740);await cmd('files');await p.setInputFiles('#upload','output/second.json');await tap('#replace');
 assert.equal((await data()).rows['E50-S012'].time,'00:38.07');
 console.log('PASS native exports imported twice in fresh contexts, editing draft on phone');
 await cmd('undo');assert.equal((await data()).rows['E50-S012'].time,'');
 await p.evaluate(()=>{window.nativeWrite=Storage.prototype.setItem;Storage.prototype.setItem=function(){throw new Error('blocked')}});
 await cmd('redo');assert.ok(await p.isVisible('#failure'));
 await p.evaluate(()=>{Storage.prototype.setItem=window.nativeWrite});await cmd('retry');
 await p.reload();assert.equal((await data()).rows['E50-S012'].time,'00:38.07');
 console.log('PASS failed write, retry, reload');
 await check('phone');await edit('E50-S012');await check('edit');await next();await check('desktop')
}finally{await b.close()}
