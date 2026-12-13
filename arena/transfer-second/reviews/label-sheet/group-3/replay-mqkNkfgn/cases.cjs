const {fs,products,sizes,run,open,snap,save,settle}=require('./harness.cjs')
const {act,edit,btn,observe,select}=require('./ui.cjs'),{parse,json,eq,reopen,importFile,svg}=require('./flow.cjs')
const dirTop=process.argv[2]||'cases'
run(async b=>{
 for(let a of products){
  const dir=dirTop+'/'+a+'/', log={};fs.mkdirSync(dir,{recursive:true})
  let o={a,...await open(b,a,sizes[0])}, expected=parse('../../../original/sample.json')
  async function compare(name,patch={}){
   const e=structuredClone(expected)
   for(let [k,v] of Object.entries(patch))Object.assign(e.pages[0].stickers.find(s=>s.id===k),v)
   await snap(o.p,dir+name)
   const fields=await observe(o)
   const result=await json(o,dir+name+'.json')
   log[name]={fields,allMatch:eq(result,e)}
   save(dir+'results.json',log)
  }
  async function action(name){await act(o,btn(o.p,name))}
  try{
   await select(o,'Info')
   await action(/Rotate right 90/)
   await compare('rotated',{info:{rotation:90}})
   await svg(o,dir+'rotated')
   await action('Undo');await compare('unrotated')
   await select(o,'studio-21')
   await edit(o,'X',99);await compare('overlap',{'studio-21':{x:99}})
   await action('Undo');await compare('overlap-undone')
   await edit(o,'Y',4);await compare('margin',{'studio-21':{y:4}})
   await edit(o,'Y',12);await compare('repaired')
   await edit(o,'Printed date','2027-04-21');await compare('new-date',{'studio-21':{date:'2027-04-21'}})
   await action('Undo');await compare('undone-date')
   await action('Spare');await action('Save');await reopen(o);await compare('saved-spare')
   const sample={version:1,name:'New print run',pages:[{id:'new-sheet',name:'New',stickers:[{...expected.pages[0].stickers[2],id:'new-label',text:'Proof label'}]}]}
   save(dir+'new-project.json',sample)
   await importFile(o,dir+'new-project.json');await snap(o.p,dir+'new-import')
   log.newImported=eq(await json(o,dir+'new-roundtrip.json'),sample)
   await action('Undo');await compare('undo-import')
   await importFile(o,dir+'new-project.json');await reopen(o);await compare('back-to-saved')
   await importFile(o,dir+'saved-spare.json');await compare('reimport')
   console.log(a,Object.entries(log).map(([k,v])=>[k,v===true||v.allMatch]).filter(([k,v])=>!v))
  }catch(e){console.log(a,e.message);log.failure=String(e.stack);await snap(o.p,dir+'failure')}
  finally{save(dir+'results.json',log);await o.c.close()}
 }
})

