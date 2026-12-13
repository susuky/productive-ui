const {main,fresh,aliases,V,write,json,fs,D}=require('./base.cjs');
const {panel,load,inspect,compare}=require('./matched.cjs');
async function test(s,stage){
 const r=await inspect(s,stage); console.log(s.a,stage,r.split('\n').filter(x=>/button|status|alert|confirm|dialog|heading|menuitem/.test(x)).slice(-14).join(' | '));
}
async function probe(a,i){
 const s=await fresh(a,V[i],'explore/actions-'+a+'-'+i),{p}=s;
 try {
 await load(s);await inspect(s,'received-first');
 await panel(s);await compare(s);await inspect(s,'selected');
 await s.act(s.btn(/^Restore/));await test(s,'restore');
 if(await s.btn('Cancel').isVisible()){await s.act(s.p.getByRole('button',{name:/^Restore/}).last());await test(s,'confirm')}
 if(await s.btn('More tools').isVisible()){await s.act(s.btn('More tools'));await test(s,'more');await s.act(s.btn('More tools'))}
 if(await s.btn('Download').isVisible()){await s.act(s.btn('Download'));await test(s,'download')}
 }catch(e){console.log(a,e.message);await inspect(s,'unexpected')}
 await s.close()
}
main(async()=>{for(let a of aliases)await probe(a,4)})
