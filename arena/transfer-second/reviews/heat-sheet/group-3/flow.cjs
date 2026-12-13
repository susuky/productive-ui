const {open,snap,aliases,sizes,txt,json,read,orig,stable,fs,wait,path}=require('./base.cjs');
const {ops,aria,button,block}=require('./visual.cjs');
const {choose,dismiss,download}=require('./handoff.cjs');
async function save(p,a,pre,key,withImage=false){
 let file=pre+'-'+key;
 if(withImage)await snap(p,file);else txt(file+'.txt',await aria(p));
 await download(p,a,'json',file);await dismiss(p);
}
async function check(p,a,pre){
 const steps=[],{go,edit,scratch,swap}=ops(p,a,steps),log=(...args)=>console.log(a,...args);
 try{
 await save(p,a,pre,'initial');
 await go(/100 m Freestyle/);await snap(p,pre+'-initial100');await go(/(^|\s)50 m Freestyle/);
 await edit();await save(p,a,pre,'time',true);
 await scratch();await save(p,a,pre,'scratch',true);
 await go(/^Undo/);await save(p,a,pre,'undoScratch',true);
 await scratch();await swap();await save(p,a,pre,'swap');
 await go(/^Undo/);await save(p,a,pre,'undoSwap',true);
 await swap();await save(p,a,pre,'swappedAgain');
 await go(/^Reseed/);await snap(p,pre+'-reseedControl');
 let dlg=p.getByRole('dialog');
 if(await dlg.count()){
 log('reseed',await dlg.ariaSnapshot());
 let btn=button(dlg,/Reseed|Apply|Confirm/i);
 if(await btn.count())await go(/Reseed|Apply|Confirm/i,dlg);else throw Error('resuffix')
 }
 await save(p,a,pre,'reseeded',true);
 await go(/100 m Freestyle/);await snap(p,pre+'-reseeded100');
 log('OK');
 }catch(e){log('ERROR',e.message,block(await aria(p)));txt(pre+'-error.log',e.stack);await snap(p,pre+'-error')}
 finally{json(pre+'-steps.json',steps)}
}
async function run(b,url,dir='flow'){
 fs.mkdirSync(dir,{recursive:true});
 for(const a of aliases){let p=await open(b,url,a);try{await check(p,a,dir+'/'+a)}finally{await p.context().close()}}
}
module.exports={save,run};