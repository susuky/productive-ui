const {read}=require('./summarize.cjs');
for(let a of process.argv.slice(2)){
const choose=i=>read(a,i,'recovery')??read(a,i,'original');
console.log(a);for(let i of [1,2,3,4,5,6,7,8,9,10,11,12]){let r=choose(i);if(!r)continue;
let {actions,steps,actualViewport,visualViewportScale}=r;
let p=x=>x[1]?.replace?.(/locator\('|'\)|getByRole\('button', \{ name: | \}\)|\.last\(\)|:visible/g,'');
if(i===1)console.log('types',steps.slice(0,3).map(t=>[t.what,t.content.match(/L-\d{3}/g),t.content.includes('Today')]),steps[4]?.controls.slice(-2),steps[6]?.controls.filter(c=>!c.includes('Return ') && c.includes('Cordless drill')));
if(i===2)console.log('migration',actions.filter(x=>['open','same browser context and URL'].includes(x[0])).map(a=>a.slice(1,4)));
if(i===3||i===4||i===11)console.log('route',i,actions.filter(x=>['click','tap','fill','type','matches','key','dialog','choose'].includes(x[0])).map(x=>['tap','click','fill'].includes(x[0])?p(x):x[0]==='key'?x[1][0]:x[0]==='matches'?'':x[1]).join(' '));
if(i===4)console.log('keyboard',actions.filter(x=>x[0]==='focus').filter((x,i,arr)=>!x[1].onScreen||['member','submitLoan','review'].includes(x[1].id)).slice(-6),steps.map(t=>t.what+' '+t.content.slice(-107).replace(/\s+/g,' ')));
if([11,12].includes(i))console.log('phone',i,steps.map(t=>[t.what,t.controls.filter(c=>/Return .*T-00[23]/.test(c)),t.width,t.scroll]));
}}
