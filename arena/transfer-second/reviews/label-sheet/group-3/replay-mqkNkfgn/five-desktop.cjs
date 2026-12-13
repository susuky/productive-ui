const {fs,products,sizes,run,open,snap,save,settle}=require('./harness.cjs')
const {exact,observe,edit,act,btn}=require('./ui.cjs')
const {parse,eq,json,download}=require('./flow.cjs')
const folder=process.argv[2]||'five', allowed=process.argv.slice(3)
run(async b=>{
 for(let a of products){
  if(allowed.length&&!allowed.includes(a))continue
  for(let s of [sizes[0]]){
   const id=folder+'/'+a+'/'+s.join('x'), log={}
   fs.mkdirSync(folder+'/'+a,{recursive:true})
   let o={a,...await open(b,a,s)}, {p,c}=o, step='選取與輸入'
   try{
    await exact(o,id+'-pick')
    await snap(p,id+'-edited')
    log.edited=await observe(o)
    step='修改 X'
    await edit(o,'X',112)
    log.change=await observe(o)
    step='復原'
    await act(o,btn(p,'Undo'))
    log.restore=await observe(o)
    await snap(p,id+'-corrected')
    step='下載 SVG'
    await require('./flow.cjs').svg(o,id);log.svg=id+'.svg'
    step='匯出 JSON'
    const expected=parse('../../../original/sample.json');Object.assign(expected.pages[0].stickers[1],{x:111,y:16,text:'Studio pass · team B'})
    log.exactJSON=eq(await json(o,id+'.json'),expected)
    console.log(id,log.edited.X,log.change.X,log.restore.X,log.exactJSON)
   }catch(e){console.log(id,step,e.message.slice(0,200));log.failure={step,reason:e.message};save(id+'-failure.txt',String(e.stack));await snap(p,id+'-failure')}
   finally{save(id+'-result.json',log);await c.close()}
  }
 }
})

