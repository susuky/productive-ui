const {readFileSync}=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const diff=vm.runInNewContext(readFileSync(path.join(__dirname,'../site/line-diff.js'),'utf8')+';lineDiff');
const texts=['','\n','\n\n','a','a\n','\na','a\na','a\nb','b\na','a \n','a  \n','\ta\n\n','a\nb\nc','a\nb\na','a\nb\na\nb\na','公告✨','A\n\nB\nA\nA\nB'];
function check(a,b) {
    const rows=Array.from(diff(a,b));
    const old=rows.filter(r=>r.old),now=rows.filter(r=>r.now);
    assert.equal(old.map(r=>r.text).join('\n'),a);
    assert.equal(now.map(r=>r.text).join('\n'),b);
    assert.ok(old.every((r,i)=>r.old===i+1));
    assert.ok(now.every((r,i)=>r.now===i+1));
    const aa=a?a.split('\n'):[],bb=b?b.split('\n'):[];
    const cost=Array.from({length:aa.length+1},(_,i)=>Array.from({length:bb.length+1},(_,j)=>i+j));
    for(let i=1;i<=aa.length;i++) for(let j=1;j<=bb.length;j++) {
        cost[i][j]=aa[i-1]===bb[j-1]?cost[i-1][j-1]:1+Math.min(cost[i-1][j],cost[i][j-1]);
    }
    assert.equal(rows.filter(r=>!r.old||!r.now).length,cost[aa.length][bb.length]);
}
for(const a of texts) for(const b of texts) check(a,b);
console.log('PASS',texts.length**2,'ordered pairs of blank, terminal LF, whitespace, repeated, moved and Unicode lines reproduce both inputs with minimal additions and removals');
