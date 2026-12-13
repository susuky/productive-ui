const assert = require('node:assert/strict');
const fs = require('node:fs');
const {original,approved,draft}=require('./checks.cjs');
const code=fs.readFileSync(process.argv[3]||'site/versions.js','utf8').split('(function()')[0];
const compare=new Function(code+'; return versionChanges')();
const sample=compare(approved,draft);
console.log('removed',sample.filter(r=>!r.current).map(r=>r.text),'added',sample.filter(r=>!r.old).map(r=>r.text));
assert.deepEqual(sample.filter(r=>!r.current).map(r=>r.text),['# Approved release','Thursday, 18:00','Bring a printed list.  ','Keep the previous handoff.','[^1]: Contact Mei for the final headcount.']);
const strings=[''];
for (const a of ['A','B','']) for (const b of ['A','B','']) for (const c of ['A','B','']) for(const d of ['A','B','']) {
    strings.push([a,b,c,d].join('\n'));
}
const lines=s=>!s?[]:s.split('\n').map((v,i,a)=>!v&&i===a.length-1?null:v);
let cases=0;
for (const s of strings) for(const t of strings) {
   const x=lines(s),y=lines(t),rows=compare(s,t);
   assert.deepEqual(rows.filter(r=>r.old).map(r=>r.text),x);
   assert.deepEqual(rows.filter(r=>r.current).map(r=>r.text),y);
   const costs=Array.from({length:x.length+1},()=>new Array(y.length+1));
   for(let i=0;i<=x.length;i++) for(let j=0;j<=y.length;j++) {
     costs[i][j]=!i||!j?i+j:(x[i-1]===y[j-1]?costs[i-1][j-1]:1+Math.min(costs[i-1][j],costs[i][j-1]));
   }
   assert.equal(rows.filter(r=>!r.old||!r.current).length,costs[x.length][y.length]);
   cases++;
}
console.log('PASS 兩側可逐行重建，最少增刪數量正確，共', cases, '組含重複空白、末行換行、空稿');
