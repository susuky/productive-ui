const {main,fresh,aliases,V,write}=require('./base.cjs');
main(async()=>{for(let a of aliases){
 let s=await fresh(a,V[0],'explore/'+a),{p}=s;
 console.log(a,JSON.stringify((await s.buttons()).slice(0,17)));
 console.log((await s.roles()).slice(0,540));
 await s.close()
}})
