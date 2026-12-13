const {serve,aria,names,data,stable,write}=require('./base.cjs');
serve(async fresh=>{
const p=await fresh('original');console.log(await aria(p));console.log('original:',await p.getByRole('button').allTextContents());await p.context().close();
for(const name of names)for(const s of [0,4]){
let q=await fresh(name,s);const snapshot=await aria(q);write('orientation/'+name+'-'+s+'.json',snapshot);console.log(name,s,snapshot.slice(0,1050),snapshot.length>1050?snapshot.slice(-570):'');await q.context().close()}
})
