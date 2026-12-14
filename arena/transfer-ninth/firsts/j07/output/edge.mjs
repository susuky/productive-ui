import {run,tiny,desktop,shot} from './testkit.mjs';
import assert from 'node:assert/strict';
import original from '../input/inputs/breakwater.json' with {type:'json'};
const probe={...original,name:'Exact edge',endsPerCm:2.5,pieces:1,clothCm:100,loomCm:0,gapCm:999,takeUpPct:15,repeat:2,stripes:[{yarn:'I07',ends:22},{yarn:'I07',ends:78},{yarn:'I09',ends:2}]};
await run(async open=>{
const p=await open(tiny);await p.locator('#row-0').waitFor();
const tap=async s=>p.locator(s).first().tap()
await tap('nav [data-act=stock]');await tap('.allCones');await shot(p,'expanded-tiny')
await p.evaluate(()=>window.scrollTo(0,document.body.scrollHeight));await shot(p,'expanded-end')
await tap('nav [data-act=sequence]');await tap('#row-5 [data-act=more]');assert.equal(await p.inputValue('#ends-5'),'13');await tap('[data-act=undo]');assert.equal(await p.inputValue('#ends-5'),'12');
console.log('Tiny stock at bottom, return to stripe, adjust and undo passed')
const d=await open(desktop);await d.locator('#row-0').waitFor()
const upload=async plan=>d.locator('#file').setInputFiles({name:'read.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(plan))})
for(const mutant of [{schema:'reed-warp/2'},{repeat:0},{pieces:1.5},{endsPerCm:0},{gapCm:-2},{name:''},{stripes:[]},{stripes:[{yarn:'C01',ends:1.5}]},{stripes:[{yarn:'unknown',ends:1}]}]){
 await upload({...probe,...mutant});await d.locator('dialog.failure').waitFor();await d.keyboard.press('Escape');assert.equal(await d.locator('.job:visible').innerText(),'Breakwater');
}
console.log('Rejected nine bad imports without changing current card')
await upload(probe);await d.locator('.job:visible').filter({hasText:'Exact edge'}).waitFor()
assert.equal(await d.locator('#stats b').nth(2).innerText(),'115');assert.equal(await d.locator('#stats b').nth(1).innerText(),'81.6');assert.equal(await d.locator('#rows .item').count(),3)
assert.equal(await d.locator('#inventory td').nth(2).textContent(),'0.00')
await d.locator('header [data-act=sheet]').click();assert.equal(await d.locator('article table:first-of-type tbody tr').count(),3);
await d.pdf({format:'Letter',path:'output/edge.pdf'});console.log('exact integer ceiling, one-piece gap omitted, adjacent identical stripes, exact stock, printable order passed')
});
