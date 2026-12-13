const{make,shot,names,ports}=require('./base.cjs');
make(async open=>{for(const a of names){
 const s=await open(a,ports[4]);try{
 const p=s.p,loc=p.getByText(a==='Q04'||a==='Q30'?'Open studio':'Project',{exact:true}).first();await loc.tap();await shot(p,'menus/'+a);
 console.log(a,(await p.locator('body').ariaSnapshot()).split('- main')[0])
 }catch(e){console.log(e.message)}finally{await s.ctx.close()}
}})
