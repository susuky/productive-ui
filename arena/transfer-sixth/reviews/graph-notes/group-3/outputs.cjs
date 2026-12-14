const {run,base,origin,fs,path,save,east,west}=require('./common.cjs')
const {graph,exportOne}=require('./workflow.cjs')
async function raw(t,on){
 await t.openVisible('#raw input',t.id.options)
 if(await t.loc('#raw input').isChecked()!==on)await t.act('#raw input')
 await t.pause(320);await t.dismiss();await t.pause(200)
}
async function format(t,v){
 await t.openVisible('#format select',t.id.options)
 if(await t.loc('#format select').inputValue()!==v)await t.choose('#format select',v)
 await t.dismiss();await t.pause(340)
}
async function main(t){
 t.report.requests=[];t.report.outputs={}
 await t.init(origin+'/site/index.html');await t.dotInput(graph);await t.toGraph()
 await t.select('east');await t.note(east);await t.select('west');await t.note(west);await t.select('east')
 await t.engine('neato');await t.shot('01-start')
 for(const fmt of ['svg','raw','png','json','xdot','plain','ps']){
  try{
   if(fmt==='raw')await raw(t,true);else await format(t,fmt)
   const snap=await t.shot('02-'+fmt)
   const txt=await t.seen('#text')?await t.loc('#text').textContent():null
   if(txt)fs.writeFileSync(path.join(t.dir,'display-'+fmt+'.txt'),txt)
   const file=await exportOne(t,'02-'+fmt)
   t.report.outputs[fmt]={file,raw:snap.raw,format:snap.format,rendered:txt?.length,
    aria:await t.loc('#download').getAttribute('aria-disabled')}
   if(fmt==='raw')await raw(t,false)
  }catch(e){t.report.firstFailures.push({fmt,error:e.stack});await t.shot('stopped-'+fmt);await t.dismiss()}
 }
 await format(t,'svg');await raw(t,false);await t.shot('03-back')
 await t.select('west');await t.shot('04-west');await t.select('east');await t.shot('04-east')
}
run(process.argv[2]||'output-replay',main)
