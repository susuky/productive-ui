const assert=require('node:assert/strict');
require('./harness.cjs')(async ({create,sample,get,shot})=>{
const p=await create(320,568,'/input/app/');
await p.setInputFiles('#file','input/samples/evening.json');
await p.waitForSelector('#rows tr');
assert.deepEqual(await get(p),sample);
await shot(p,'prior');
await p.selectOption('#session','all');await p.fill('#query','jordan');
const buttons=await p.getByRole('button',{name:/Jordan/}).all();
await buttons[1].click();
await p.check('#checked');await p.fill('#notes','已領物資');
await p.click('#save');
assert.equal((await get(p)).attendees[8].checkedIn,true);
await p.click('#undo');await p.reload();assert.deepEqual((await get(p)).attendees,sample.attendees);
console.log('Original import → both Jordans → C109 check-in with notes → undo → reload OK');
await p.setContent('<style>*{box-sizing:border-box}body{padding:10px;background:#ecf0f6;color:#122744;font:16px Arial,"Noto Sans CJK TC";margin:0}article{background:white;border-radius:10px;display:flex;align-items:center;margin:7px 0;padding:10px;gap:12px}aside{font:700 16px monospace;color:#294cbb;text-align:center;border-right:1px dashed #b8c2d5;padding-right:11px}span,p{font-size:13px;color:#4b5f76;font-weight:400;margin:4px 0 0}button{background:#2448bb;color:white;border:0;border-radius:8px;padding:11px 12px;font:15px Arial;margin-left:auto}section{margin-bottom:30px}</style>'+[1,2].map(i=>'<section>'+sample.attendees.filter(x=>x.name==='Jordan Lee'||x.name==='李佳怡').slice(0,3).map(x=>'<article>'+(i===1?'<aside>'+x.ticket+'<p>'+x.session+'</p></aside>':'')+'<div><b>'+x.name+'</b>'+(i===2?' <span>'+x.ticket+'</span>':'')+'<p>'+x.organization+(i===2?' · '+x.session:'')+'</p></div><button>報到</button></article>').join('')+'</section>').join(''));
await shot(p,'directions')
});
