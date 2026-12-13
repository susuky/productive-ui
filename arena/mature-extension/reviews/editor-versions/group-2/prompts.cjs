const {main,fresh,aliases,V,write}=require('./base.cjs');
main(async()=>{for(let a of aliases){
 let dir='explore/confirm-'+a,s=await fresh(a,V[0],dir),{p}=s;
 try {
  await s.act(s.btn('Versions'));await s.choose(s.btn(a==='X04'?'Open JSON':'Import JSON'),'../../review-fixture.json');
  let r=await s.roles();write(dir+'/roles.txt',r); console.log(a,r.slice(-875)); await s.shot('before')
 }catch(e){console.log(a,e.message);await s.shot('failure')}
 await s.close()
}})
