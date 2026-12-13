import {run,key,fixture} from './lab.mjs';
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs';
import {auditInterface} from '../guide/scripts/audit-interface.mjs';
import assert from 'node:assert/strict';
const grid=async locator=>{
 const result=await locator.evaluate(b=>{
   const r=b.getBoundingClientRect();
   const fail=[];
   for(let i=0;i<5;i++)for(let j=0;j<5;j++){
     const hit=document.elementFromPoint(r.left+2+(r.width-4)*i/4,r.top+2+(r.height-4)*j/4);
     if(!b.contains(hit)) fail.push([i,j,hit?.tagName]);
   }
   return [r.width,r.height,fail];
 });
 console.log('5x5 grid',String(locator),result);
 assert.deepEqual(result[2],[]);
};
await run(async open=>{
 const p=await open(320,568);
 const state=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
 const doc=structuredClone(fixture);
 doc.properties={other:'unchanged'};
 doc.attendees[10].notes='第一行\r\n第二行\r\n   ';
 doc.attendees[10].session='夜間';
 doc.attendees[10].extra={caption:'<strong>原始欄位</strong>'};
 doc.filters.session='夜間';
 await p.locator('#file').setInputFiles({name:'night.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(doc))});
 await p.waitForSelector('li');assert.deepEqual(await state(),doc);
 await grid(p.locator('.check'));await p.locator('.open').tap();await grid(p.locator('#save'));
 await p.locator('#checked').check(); await p.locator('#save').tap();
 const expected=structuredClone(doc);
 expected.attendees[10].checkedIn=true;
 expected.undo={id:'p011',previous:{checkedIn:false,notes:doc.attendees[10].notes}};
 assert.deepEqual(await state(),expected);
 await p.locator('#undo').tap();assert.deepEqual(await state(),{...doc,undo:null});
 console.log('PASS extra fields, CRLF preservation, custom session, exact status-only change, exact undo');
 await p.locator('.open').tap();
 for (const selector of ['#detail','#manager']) {
   for (const root of [true,false]) {
    await p.evaluate(enlargeText, root?2:{factor:2,includeRoot:false});
    const result=await p.evaluate(auditInterface);
    console.log(selector,'200% text root',root,JSON.stringify(result.findings));
    await p.screenshot({path:'output/scaled-'+selector.slice(1)+'-'+root+'.png'});
    await p.evaluate(restoreText);
   }
   await p.keyboard.press('Escape');
   if(selector==='#detail')await p.locator('#files').tap();
 }
 await p.selectOption('#session','all');
 await p.selectOption('#status','done');
 assert.equal(await p.locator('li').count(),5);
 await p.fill('#query','C108');await p.locator('.done').tap();
 await p.locator('#checked').uncheck();
 await p.fill('#notes','新內容');
 await p.setViewportSize({width:1280,height:800});
 assert.equal(await p.inputValue('#notes'),'新內容');assert(!await p.locator('#detail').isVisible());
 await p.locator('#save').click();assert.equal(await p.locator('li').count(),0);
 await p.locator('#undo').click();assert.equal(await p.locator('li').count(),1);
 assert.deepEqual((await state()).attendees,doc.attendees);
 console.log('PASS done-only correction, resize, undo restores check and notes');
});
