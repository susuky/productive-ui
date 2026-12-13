const {fs,path,aliases,sizes,dot,design,access,wait,snap,dump,boot}=require('./common.cjs');
const {ui}=require('./interactions.cjs');
const folder='first/work/Q32',f=folder+'/07-graphviz-workspace.json';
boot(async open=>{
 for (let size of [sizes[3],sizes[0]]){
 const x=await open('Q32',size),u=ui(x);let rec=[];
 const take=async step=>{await x.photo(folder+'/'+step);rec.push({step,ui:await u.summary()});dump(folder+'/'+size.join('x')+'-confirmed.json',rec)};
 try{
  await u.receive(f);await take('confirmed-'+size.join('x'));console.log('Q32',size,await u.summary());
  if(x.mobile){
   await u.write(access+' ✓');await take('12-edited');await x.act(u.btn('Undo note change'));await wait(440);await take('13-restored');
   await u.choose('review_design');await take('14-received-design');await u.save(folder,'15-return');await take('16-returned')
  }else{
   await u.choose('review_design');await take('20-verified');for(let i=0;i<2;i++){await x.act(u.btn(/^Print queue/).last());await wait(410);await take('21-queue-'+i);await x.act(u.btn(/^Copy review/).last());await wait(410);await take('22-returned-'+i)}
  }
 }catch(e){console.log('ERROR',String(e.stack).slice(0,800));await take('error-confirmed-'+size.join('x'))}await x.ctx.close()
 }
})
