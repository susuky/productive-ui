const assert=require('node:assert/strict'),fs=require('node:fs');
require('./harness.cjs')(async open=>{
 const p=await open(1440,900);
 const csv=fs.readFileSync('input/entries.csv','utf8');
 const result=await p.evaluate(async csv=>{
   const m=await import('./model.js');
   const meet=await fetch('./data/meet.json').then(r=>r.json());
   const text=csv.replace('Ava Chen,North,00:32.40','"Chen, Ava",North,00:30.90').replace('00:37.00','');
   const d=m.openCSV(text,meet);
   const inLane=(h,l)=>m.atLane(d,'E50',h,l).entry_id;
   const ties=[inLane(2,3),inLane(2,4),inLane(1,1),inLane(1,6)];
   m.move(d,d.entries[0],null,null);
   m.changeStatus(d,d.entries[6]);
   const copy=m.openCSV(m.exportCSV(d),meet);
   return [ties,copy.entries[0].heat,copy.entries[0].name,copy.entries[1].team,copy.entries[6].previous_heat,copy.entries[6].previous_lane,copy.entries[6].status,copy.entries[11].seed_time];
 },csv);
 assert.deepEqual(result,[['E50-S001','E50-S004','E50-S010','E50-S012'],null,'Chen, Ava','North, Masters',1,5,'scratched','']);
 console.log('PASS known-time and blank-time ID ties, unassigned CSV, quoted team/name, previous scratch placement.');
 await p.locator('[data-action=import]').click();await p.locator('#load-file').setInputFiles({name:'invalid.csv',mimeType:'text/csv',buffer:Buffer.from(csv.replace('00:32.40','00:79.12'))});
 await p.locator('#error').waitFor();assert.match(await p.locator('#error').innerText(),/E50-S001/);
 await p.locator('[data-action=close]').click();
 assert.match(await p.locator('button[data-id=E50-S001]').innerText(),/00:32.40/);
 console.log('PASS invalid CSV import retained previous meet.');
});
