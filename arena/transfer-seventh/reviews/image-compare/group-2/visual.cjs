const {launch,client,draft,aliases,sizes}=require('./common.cjs')
async function run(browser,origin,a,s){
 let r,folder=(process.env.RUN||'visual')+'/'+a+'/'+s, file
 try{
  r=await client(browser,origin,a,s,folder,'sender')
  await r.open(draft);await r.settle();await r.snap('step-1')
  await r.press(r.ui.pin);await r.backIf();await r.brush()
  await r.draw(.70);await r.compareIf();await r.settle();await r.snap('step-2')
  await r.divide(.4);await r.settle();await r.snap('step-3')
  file=await r.download('portable',r.ui.project)
  await r.close()
  r=await client(browser,origin,a,s,folder,'receiver')
  await r.open(file,true);await r.settle();await r.compareIf();await r.settle();await r.snap('step-4')
  await r.backIf();await r.brush();await r.draw(.25);await r.compareIf();await r.settle();await r.snap('step-5')
  console.log(a,s,'OK',r.rec.actual.css,r.rec.snapshots.map(d=>d.visible.match(/Brush #\d+|\d+%/g)))
 }catch(e){console.log(a,s,e.message.slice(0,450));if(r){r.log('exception',{error:e.message});await r.snap('blocked')}}
 finally{await r?.close()}
}
launch(async(b,o)=>{for(let a of (process.env.A?.split(',')||aliases))for(let s of (process.env.S?.split(',')||sizes))await run(b,o,a,s)})
