import {fromCSV,toCSV,readPlan,seed} from '../site/model.js';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const meet=JSON.parse(fs.readFileSync('site/meet.json'));
const csv=fs.readFileSync('site/entries.csv','utf8');
const data=fromCSV(meet,csv.replace('00:31.85','00:30.90').replace('Noah Lin','"Lin, Noah"'));
const [a,b]=['E50-S002','E50-S004'].map(id=>data.entries.find(e=>e.entry_id===id));
assert.equal(a.lane,3);assert.equal(b.lane,4);
a.seed_time='';b.seed_time='';
seed(data,'E50');assert.equal(a.lane,5);assert.equal(b.lane,1);
assert.deepEqual(fromCSV(meet,toCSV(data)),data);
console.log('Tied seeded and unseeded entries sorted by ID, quoted swimmer and team preserved in CSV roundtrip');
for(const size of [320,390,1440]) {
 const plan=readPlan(JSON.parse(fs.readFileSync('output/'+size+'-meet.json')));
 const from=fromCSV(meet,fs.readFileSync('output/'+size+'-meet.csv','utf8'));
 assert.deepEqual(from.entries,plan.entries);
 assert.deepEqual(from.originalEntries,plan.originalEntries);
 const print=fs.readFileSync('output/'+size+'-heat.txt','utf8');
 for(const expected of ['E100','E50','(S001)','(S007)','Scratched','Vacant','Unassigned','00:29.09','01:12.30','North, Masters']) assert(print.includes(expected));
 console.log(size,'PDF contents and exported CSV vs JSON original + current entries passed');
}
