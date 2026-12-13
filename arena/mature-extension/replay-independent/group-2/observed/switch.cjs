const {main,fresh,aliases,V,write,json,fs,D,F,path}=require('./base.cjs');
const {panel,load,inspect,compare}=require('./matched.cjs');
const {backToList,closePanel,format,exportWork,inputName,utf,swipe}=require('./resume.cjs');
const equal=require('node:util').isDeepStrictEqual;
async function browse(a){
 const s=await fresh(a,V[4],'switch/'+a),out={a};
 try{
 await load(s);await inspect(s,'received-first');await panel(s);await inspect(s,'list');
 await compare(s);await inspect(s,'from-1');
 if(a==='X12')await s.act(s.btn('Newer version'));
 else {await backToList(s);await inspect(s,'back-to-list');await compare(s,1)}
 await inspect(s,'second');
 if(['X12','X04'].includes(a)){await swipe(s);await inspect(s,'second-bottom')}
 if(a==='X12')await s.act(s.btn('Older version'));
 else {await backToList(s);await compare(s,0)}
 await inspect(s,'again');await closePanel(s);out.same=equal((await exportWork(s,'undisturbed')).obj,F)
 }catch(e){out.error=e.message.slice(0,260);s.log('error',e.stack);await inspect(s,'halt')}
 finally{write(s.dir+'/result.json',out);console.log(out);await s.close()}
}
main(async()=>{for(let a of aliases)await browse(a)})
