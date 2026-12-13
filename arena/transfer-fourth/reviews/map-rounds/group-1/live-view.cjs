const {open,run,save,log,fs,path,entries,snap,sizes,settle}=require('./base.cjs')
const {btn,record,start}=require('./actions.cjs')
const {out,tap}=require('./transfer2.cjs')
const {pan,select}=require('./handoff.cjs')
const {create}=require('./receive.cjs')
const {state}=require('./native.cjs')
const probe=async(b,a,i)=>{
 const d='views/'+a+'/'+sizes[i].join('x'),source='screens/'+a+'/',base=source+'1440x900/downloads/',s={}
 const keep=async (x,name)=>{s[name]=await state(x.p);save(d+'/states.json',s)}
 try{
  if(i===0){
   const x=await create(b,a,0,d,path.resolve(base+'undo.json')),p=x.p
   await tap(x,a==='V32'?p.getByRole('radio',{name:'分區圖'}):p.getByText('分區圖',{exact:true}).first(),'switch-zone')
   await settle(p,350);await tap(x,btn(x,/^(放大|Zoom in)$/),'zoom-in');await settle(p,550);await pan(x)
   await keep(x,'panned');await select(x,4);await settle(p,360)
   await keep(x,'settled');await snap(p,d+'/settled',60);await out(x,'settled')
   await p.reload();await snap(p,d+'/reload',710);await keep(x,'reload');await out(x,'reload')
   await p.context().close()
  }else{
   const x=await create(b,a,i,d,path.resolve(base+'handoff.json'))
   await keep(x,'first');await out(x,'live-received')
   await x.p.context().close()
   const y=await create(b,a,0,d+'/return',path.resolve(source+sizes[i].join('x')+'/downloads/phone.json'))
   await keep(y,'returned');await out(y,'live-returned')
   await y.p.context().close()
  }
 }catch(e){log('views/errors.jsonl',{a,i,error:e.stack})}
}
if(require.main===module)run(async b=>{for(let a of entries)await Promise.all(sizes.map((_,i)=>probe(b,a,i)))})
