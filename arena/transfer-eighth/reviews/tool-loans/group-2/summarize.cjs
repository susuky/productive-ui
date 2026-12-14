const {fs,path,all,sizes,save,sa}=require('./runtime.cjs'),{parse,csvCheck,pair,newRecord,dueOn,originalNote}=require('./compare.cjs');
function read(a,i,t='original'){
const p='core/'+a+'/'+t+'/TL'+String(i).padStart(2,'0');
if(!fs.existsSync(p+'/journey.json'))return;
return {...JSON.parse(fs.readFileSync(p+'/journey.json','utf8')),p}}
function condensed(a,i,t){
let r=read(a,i,t);if(!r)return;let {id,steps,actions,completed,files,problems}=r;
let c=[a,id,t,completed?'ok':r.error?.slice(0,120),problems.map(x=>x[0]).join(','),r.actualViewport??steps[0]?.actualViewport,'x'+(r.visualViewportScale??steps[0]?.visualViewportScale)];
if(i===4){let keys=actions.filter(x=>x[0]==='key').map(x=>x[1]),freq={};for(let k of keys)freq[k]=(freq[k]||0)+1;c.push(freq,actions.filter(x=>x[0]==='type').map(x=>x[1]).join('+'),actions.filter(x=>x[0]==='native navigation'))}
if(i===5)c.push(steps.map(x=>[x.what,x.controls.filter(v=>/T-002|review|submitLoan/.test(v))]));
if(i===9)c.push(r.csv?.header)
if(i>10){c.push(actions.filter(x=>x[0]==='tap').length,steps.map(s=>s.what+':'+s.content.split('T-002').length+'/'+s.content.split('T-003').length))}
console.log(JSON.stringify(c))}
if(require.main===module)for(let a of process.argv.slice(2))for(let i=1;i<=12;i++)for(let t of fs.readdirSync('core/'+a))condensed(a,i,t);module.exports={read,condensed};
