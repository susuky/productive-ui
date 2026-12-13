const assert = require('node:assert/strict');
const source = require('node:fs').readFileSync(require('node:path').join(__dirname,'../site/versions.js'),'utf8');
const compare = require('node:vm').runInNewContext(source.split('const versionStore')[0]+'\nlineDiff');
const examples=[''];
for (const first of ['\n','A\n','B\n','A  \n','專案\n']) {
  for(const second of ['','\n','A\n','B\n','A  \n','專案\n']) {
    for (const third of ['','A','B','\n','A\n','B\n']) examples.push(first+second+third);
  }
}
function cost(a,b) {
  const lhs=a.match(/[^\n]*\n|[^\n]+$/g)||[];
  const rhs=b.match(/[^\n]*\n|[^\n]+$/g)||[];
  const table=Array.from({length:lhs.length+1},(_,i)=>Array.from({length:rhs.length+1},(_,j)=>i+j));
  for(let i=1;i<=lhs.length;i++) for(let j=1;j<=rhs.length;j++) {
    table[i][j]=lhs[i-1]===rhs[j-1] ? table[i-1][j-1] : 1+Math.min(table[i-1][j],table[i][j-1]);
  }
  return table[lhs.length][rhs.length];
}
let count=0;
for(const a of new Set(examples)) for(const b of new Set(examples)) {
  const rows=compare(a,b);
  assert.equal(rows.filter(([kind])=>kind!=='added').map(r=>r[1]).join(''),a);
  assert.equal(rows.filter(([kind])=>kind!=='removed').map(r=>r[1]).join(''),b);
  assert.equal(rows.filter(([kind])=>kind!=='same').length,cost(a,b));
  count++;
}
console.log('PASS',count,'distinct before/after pairs, optimal line counts and exact source/draft text');
