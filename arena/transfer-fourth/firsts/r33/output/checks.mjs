import {start,shot,audit} from './helpers.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
async function download(p,selector,filename){
 const pending=p.waitForEvent('download')
 await p.locator(selector).first().click();
 const file=await pending;await file.saveAs('output/'+filename)
}
const snap=(p)=>p.evaluate(()=>({
 title:document.querySelector('#title').textContent,
 standard:Array.from(document.querySelectorAll('#standard-table tbody tr'),tr=>[tr.querySelector('.tag').textContent,tr.querySelector('.label').textContent,tr.querySelector('.resp input').value,tr.querySelector('.include input').checked,tr.querySelector('.value').textContent]),
 samples:Array.from(document.querySelectorAll('#unknown-table tbody tr'),tr=>[tr.querySelector('.tag').textContent,tr.querySelector('.label').textContent,tr.querySelector('.resp input').value,tr.querySelector('.value').textContent]),
 formula:document.querySelector('#equation').textContent,
 detail:document.querySelector('#detail').textContent,
 active:document.querySelector('.active .tag')?.textContent
}))
const upload=async(p,files,work=false)=>{
 await p.locator('#bar [data-action="'+(work?'open':'import')+'"]').click()
 await p.locator('#upload').setInputFiles(files);
 await p.locator('button[type=submit]').click()
}
const edit=async(p,idx,value,kind='standard')=>{
 const t=p.locator('#'+kind+'-table .resp input').nth(idx)
 await t.fill(value);await t.press('Enter')
}
const delay=ms=>new Promise(f=>setTimeout(f,ms));
await start(async page=>{
 const p=await page();
 const home=await snap(p);
 assert.deepEqual(home.samples.map(r=>r[3]),['18.666667','26.666667','6.666667'])
 assert.deepEqual(home.standard.map(r=>r[4]),['+0.066667','+0.016667','−0.033333','−0.083333','−0.133333','+0.166667'])
 assert.equal(home.active,'s5');
 console.log('PASS initial regression, six signed residuals, three unknowns, s5 maximum')
 await download(p,'#results','initial-results.csv');
 await p.locator('#detail button').click();
 const excluded=await snap(p);
 assert.deepEqual(excluded.samples.map(r=>r[3]),['20.000000','30.000000','5.000000'])
 assert.deepEqual(excluded.standard.slice(0,5).map(r=>r[4]),Array(5).fill('0.000000'))
 assert.deepEqual(excluded.standard[5],['s5','重測\n50 mg/L','1.45',false,'已排除'])
 await download(p,'#standards-csv','excluded-standards.csv');await download(p,'#results','excluded-results.csv')
 await p.reload();assert.deepEqual(await snap(p),excluded)
 await p.locator('#undo').click();assert.deepEqual(await snap(p),home)
 await p.locator('#redo').click();assert.deepEqual(await snap(p),excluded)
 console.log('PASS exclusion, preserved measurement, reload, undo, redo')
 await edit(p,2,'0.5034567891234567')
 const changed=await snap(p);assert.equal(changed.standard[1][2],'0.30')
 assert.equal(changed.standard[2][2],'0.5034567891234567')
 assert.notEqual(changed.samples[0][3],excluded.samples[0][3])
 await p.keyboard.press('Control+z');assert.equal((await snap(p)).standard[2][2],'0.50');
 await p.reload();await edit(p,2,'0.50');await p.keyboard.press('Control+Shift+z')
 assert.deepEqual(await snap(p),changed)
 await edit(p,1,'0.72','unknown');
 await p.locator('#unknown-table .record').first().click()
 const state=await snap(p);assert.equal(state.active,'u01')
 await p.reload();assert.deepEqual(await snap(p),state)
 await delay(100);await shot(p,'selected-unknown')
 console.log('PASS duplicate labels corrected independently and full precision redo after unchanged save and reload')
 await download(p,'#bar [data-action=save]','work.json')
 await download(p,'#results','changed-results.csv');await download(p,'#standards-csv','changed-standards.csv');
 const q=await page(1280,800)
 await upload(q,'output/work.json',true);
 assert.deepEqual(await snap(q),state)
 await q.reload();assert.deepEqual(await snap(q),state);
 await edit(q,5,'1.10');await q.locator('#undo').click();
 assert.deepEqual((await snap(q)).standard,state.standard)
 console.log('PASS portable work file restored in isolated client, reloaded, edited and undone')
 await p.locator('#bar [data-action=new]').click();await p.locator('#newname').fill('新分析一')
 await p.locator('button[type=submit]').click()
 assert.equal((await snap(p)).standard.length,0);assert.equal((await snap(p)).samples.length,0)
 await p.reload();assert.equal((await snap(p)).title,'新分析一')
 await shot(p,'blank');await audit(p,'blank')
 await p.locator('#bar [data-action=import]').click()
 await p.locator('#upload').setInputFiles([{name:'bad.csv',mimeType:'text/csv',buffer:Buffer.from('id,label,response\ru,a,1\ru,b,2')}])
 await p.locator('#msg').waitFor({state:'visible'})
 assert.ok((await p.locator('#msg').innerText()).includes('重複'))
 assert.ok(await p.locator('button[type=submit]').isDisabled())
 await shot(p,'invalid-file');await audit(p,'invalid-file')
 await p.locator('#upload').setInputFiles(['input/samples/unknowns.csv','input/samples/standards.csv'])
 await p.locator('button[type=submit]').click();
 const loaded=await snap(p);assert.deepEqual(loaded,{...home,title:'新分析一'})
 await p.locator('.include input').last().click()
 await upload(p,'input/samples/unknowns.csv')
 assert.deepEqual((await snap(p)).standard,excluded.standard)
 console.log('PASS persistent blank, duplicate ID rejection, both CSV files, unknown-only replacement preserving standard exclusions')
 await p.locator('#bar [data-action=open]').click()
 await p.locator('#upload').setInputFiles([{name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{"format":"Linia","title":"bad"}')}])
 await p.locator('#msg').waitFor({state:'visible'})
 assert.ok(await p.locator('button[type=submit]').isDisabled());await p.keyboard.press('Escape')
 assert.deepEqual((await snap(p)).standard,excluded.standard)
 const t=p.locator('#standard-table input[type=text]').nth(1);
 await t.fill('0.3x');await t.press('Enter');assert.equal(await t.getAttribute('aria-invalid'),'true')
 await t.press('Escape');assert.equal(await t.inputValue(),'0.30')
 for(let i=0;i<4;i++)await p.locator('.include input').nth(i).click();
 assert.ok(await p.locator('#results').isDisabled());assert.ok((await snap(p)).formula.includes('至少'))
 for(let i=0;i<2;i++)await p.locator('.include input').nth(i).click();
 assert.ok(await p.locator('#results').isEnabled());
 console.log('PASS invalid work file and invalid response kept prior data, one-point fit blocked and restored')
 await q.evaluate(()=>{const original=Storage.prototype.setItem;window.recover=()=>Storage.prototype.setItem=original;Storage.prototype.setItem=function(){throw Error('quota')}})
 await edit(q,1,'0.33');assert.ok(await q.locator('#write-error').isVisible());assert.equal(await q.locator('#saved').innerText(),'未儲存')
 await q.evaluate(()=>window.recover());await q.locator('[data-action=retry]').click()
 assert.ok(!await q.locator('#write-error').isVisible());await q.reload();assert.equal((await snap(q)).standard[1][2],'0.33')
 console.log('PASS failed storage write retained correction, retry and reload')
 await q.locator('#standard-table .resp input').last().fill('1.26')
 await q.reload()
 assert.equal((await snap(q)).standard[5][2],'1.26')
 console.log('PASS reload during a valid focused response edit')
 const r=await page(320,568,true)
 await r.locator('a[href="#standards"]').tap()
 await r.locator('.include label').last().tap({position:{x:2,y:3}})
 assert.deepEqual((await snap(r)).standard,excluded.standard)
 await edit(r,2,'0.56');await r.locator('#undo').tap();
 assert.deepEqual((await snap(r)).standard,excluded.standard)
 await r.locator('a[href="#unknowns"]').tap();await r.locator('#unknown-table .record .label').nth(1).tap()
 assert.equal((await snap(r)).active,'u02')
 await shot(r,'mobile-u02');await r.setViewportSize({width:1280,height:800})
 assert.equal((await snap(r)).active,'u02')
 await r.locator('#plot [data-point="4"]').first().tap()
 assert.equal((await snap(r)).active,'s4')
 await r.locator('.include input').first().focus();await r.keyboard.press('Space')
 assert.equal((await snap(r)).standard[0][3],false)
 console.log('PASS 320px touch label edge, correction, undo, inspection, resize, plot tap and keyboard toggling')
})
