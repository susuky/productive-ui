const {open,snap,aliases,sizes,txt,json,read,orig,stable,fs,wait,path}=require('./base.cjs');
const {ops,aria,button,block}=require('./visual.cjs');
const {choose,dismiss,download}=require('./handoff.cjs');
function variant(o,a,key){
 const all=a==='Q17'?o.original.entries:o.originalEntries;
 const e={entry_id:'E50-S015',event_id:'E50',swimmer_id:'S015',name:'Robin Lu',team:'New Club',seed_time:'00:38.80',status:'entered',note:''};
 if(key==='blank')all.length=0;else all.push(e);
 if(a==='Q17'){if(key==='blank')o.state.rows={};else o.state.rows[e.entry_id]={time:e.seed_time,scratch:false,heat:null,lane:null}}
 else{
 let rows=a==='Q23'?o.events.E50.entries:o.entries;
 if(key==='blank'){rows.length=0;if(a==='Q23')o.events.E100.entries.length=0}
 else rows.push({...e,heat:null,lane:null});
 }
 return o
}
async function extra(b,url,dir='extra'){
 fs.mkdirSync(dir,{recursive:true})
 for(const a of aliases){
 let pre=dir+'/'+a,base='flow/'+a+'-initial.json';
 let p=await open(b,url,a);
 try{
 await snap(p,pre+'-fresh');
 if(['Q20','Q24'].includes(a)){await ops(p,a).go(/^Entries/);await snap(p,pre+'-entries')}
 }finally{await p.context().close()}
 for(let k of ['blank','added']){
 let fn=pre+'-'+k,jsonFile=fn+'.json';json(jsonFile,variant(read(base),a,k));
 p=await open(b,url,a);try{
 await choose(p,a,jsonFile);await snap(p,fn);
 let dialog=p.getByRole('dialog');if(await button(dialog,/^Import meet$/i).count()){
 await ops(p,a).go(/^Import meet$/i,dialog);await snap(p,fn+'-confirmed')
 }
 let results=(await aria(p)).split('\n').filter(l=>/couldn|[Nn]ew [Mm]eet|Robin|[Aa]dd (entry|swimmer)|[Aa]lert:|[Cc]ould not|unchanged|[Uu]nable/.test(l));
 console.log(a,k,results.join('\n'));txt(fn+'-result.log',results.join('\n'));
 }catch(e){console.log(a,k,e.message);txt(fn+'-error.log',e.stack)}
 finally{await p.context().close()}
 }
 }
}
module.exports={extra};
