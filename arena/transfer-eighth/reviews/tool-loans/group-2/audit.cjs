const {read}=require('./summarize.cjs');
for(const a of process.argv.slice(2)){
console.log(a);
for(let i of [1,2,3,4,5,6,7,8,9,10,11,12]){
let r=read(a,i,'recovery')??read(a,i);if(!r)continue;
let {actions,steps,files}=r;
if(i===1)console.log('filter',steps.slice(0,3).map(t=>[t.what,t.content.match(/L-\d{3}/g),t.content.includes('Today')]),steps[4].controls.slice(-2),steps[6].controls.filter(c=>!c.includes('Return ')&& /T-00[123]/.test(c)));
if(i===2)console.log('migration',actions.filter(x=>['open','same browser context and URL'].includes(x[0])).map(x=>x.slice(1,3)));
if(i===3)console.log('checkout',actions.filter(x=>x[0]==='click').length-5,actions.filter(x=>x[0]==='fill').map(x=>x[2]));
if(i===4){console.log('focus',actions.filter(x=>x[0]==='focus').map(x=>(x[1].onScreen?'':'OFF:')+(x[1].id||x[1].text.slice(0,19)||x[1].tag)).join('>'));console.log('num',actions.filter(x=>x[0]==='key').length,actions.filter(x=>x[0]==='type').length,actions.filter(x=>x[0]==='focus'&&!x[1].onScreen).length)}
if(i===5)console.log('tries',actions.filter(x=>x[0]==='attempt').map(x=>[x[1],x[2].disabled]),steps.slice(-1)[0].controls.filter(x=>x.includes('T-002')||x.includes('review')||x.includes('submitLoan')));
if([6,7,8,9,10].includes(i))console.log(i,Object.keys(r).filter(k=>r[k]?.loans).map(k=>k+' '+r[k].loans+'/'+r[k].totalItems+' '+r[k].outstanding+'/'+r[k].availableCount),r.csv?.ok??'');
if(i>10){let s=actions.findIndex(x=>x[0]==='begin touch visit'),e=actions.findIndex(x=>x[0]==='end touch visit');console.log(i,r.actualViewport,r.visualViewportScale,actions.slice(s,e).filter(x=>x[0]==='tap').length,steps.map(x=>[x.what,x.controls.filter(c=>/Return .*T-00[23]/.test(c)).map(c=>c.match(/T-00[23]/g)[0]).join('+'),x.width,x.scroll].join(' ')))}
}}
