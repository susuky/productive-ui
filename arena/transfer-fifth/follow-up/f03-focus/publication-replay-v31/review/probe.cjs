const {session,save}=require('./base.cjs');
session(async({fresh,tab})=>{let b=await fresh();await Promise.all(['svg','arena'].flatMap(type=>[0,1,2].map(async i=>{
 let t=await tab(b,i,'first'+i,type);await t.snap('entry');let v=await t.view();save(t.out+'/controls.json',v);console.log(type,i,JSON.stringify(v.slice(0,type==='arena'?20:4)));await t.c.close();
})))})
