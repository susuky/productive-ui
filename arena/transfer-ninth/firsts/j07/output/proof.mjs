import {run,desktop,phone,tiny,shot} from './testkit.mjs';
import assert from 'node:assert/strict';
const pass=process.argv[2]||'proof'
await run(async open=>{
 for(const [name,dims] of Object.entries({tiny,phone,desktop})){
 const p=await open(dims);const touch=name!=='desktop';
 const done=()=>p.locator('#row-0').waitFor()
 await done();
 const tap=async s=>touch?p.locator(s).first().tap():p.locator(s).first().click();
 const act=a=>tap('[data-act="'+a+'"]:visible')
 console.log('Ready',name,await p.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth]))
 if(name==='tiny')await shot(p,pass+'-tiny')
 await tap('.planlink:visible');await tap('button[data-act="open"][data-i="1"]')
 await tap('#row-4 [data-act=pick]');if(name==='tiny')await shot(p,pass+'-choose')
 await p.keyboard.press('Escape')
 if(!touch)await shot(p,pass+'-desktop')
 if(touch){
  await act('stock');await act('all')
  if(name==='tiny')await shot(p,pass+'-cones')
  await act('sequence')
 }
 await p.getByRole('button',{name:'Increase ends for stripe 6'}).first().focus();
 if(touch){
  const last=p.locator('#row-5 [data-act=more]');await last.tap({position:{x:4,y:4}});assert.equal(await p.inputValue('#ends-5'),'10')
 }else{await p.keyboard.press('Enter');assert.equal(await p.inputValue('#ends-5'),'10')}
 await act('undo');assert.equal(await p.inputValue('#ends-5'),'9')
 await p.evaluate(()=>{Storage.prototype.temp=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw new Error('simulated')}})
 await tap('#row-3 [data-act=more]');assert.equal(await p.inputValue('#ends-3'),'9')
 await p.locator('#writeIssue').waitFor();await p.evaluate(()=>{Storage.prototype.setItem=Storage.prototype.temp});await act('retry');
 await p.reload();await done();assert.equal(await p.inputValue('#ends-3'),'9');await act('undo');assert.equal(await p.inputValue('#ends-3'),'8');
 await tap('.planlink:visible');await act('new');
 await p.locator('[name=name]').fill('試織');await tap('dialog [type=submit]');await done();
 assert.equal(await p.locator('.item').count(),1);
 await act('add');await tap('[data-yarn=C01]');assert.equal(await p.locator('.item').count(),2);
 await tap('.planlink:visible');await act('duplicate');await tap('dialog [type=submit]');await done();
 assert.equal(await p.locator('.item').count(),2);
 console.log(name,'edge activate + undo, failed save + retry, reload + undo, new, adjacent codes, copy pass');
 if(name==='phone'){await tap('.planlink:visible');await tap('[data-act=open][data-i="1"]');await tap('#row-1 [data-act=less]');await shot(p,pass+'-phone')}
 await p.context().close();
 }
});
