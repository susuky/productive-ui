const {run,screens,flow}=require('./basics.cjs')
async function copy(r,value){
 const c=await r.p.context().newPage()
 await c.goto('data:text/plain;charset=utf-8,'+encodeURIComponent(value))
 await c.keyboard.press('Control+a');await c.keyboard.press('Control+c');await c.close()
 await r.p.bringToFront();r.step('copied from text tab',{value})
}
async function change(r){
 await r.shape('block77')
 await r.button('#elem_id input')
 await r.report('read-id')
 await r.key('Tab');await r.report('read-class')
 await r.key('Tab');await r.report('unmodified')
 await r.button('#elem_id input')
 await r.key('End');await r.key('k');await r.key('Tab');await r.report('id')
 await r.key('End');await r.key('q');await r.key('Tab');await r.report('class')
 for(let j=1;j<=2;j++){await r.button('#tool_undo');await r.report('undo-'+j)}
 for(let j=1;j<=2;j++){await r.button('#tool_redo');await r.report('redo-'+j)}
 await copy(r,'tile檜9')
 await r.shape('block77k')
 await r.button('#elem_id input')
 await r.key('Control+a');await r.key('Control+v');await r.report('pasted-id',true,true)
 await r.key('Tab');await r.report('id-left')
 await copy(r,'方形 綠茶')
 await r.button('#elem_class input')
 await r.key('Control+a');await r.key('Control+v');await r.report('pasted-class',true,true)
 await r.key('Tab');await r.report('class-left')
 for(let j=1;j<=2;j++){await r.button('#tool_undo');await r.report('paste-undo-'+j)}
 for(let j=1;j<=2;j++){await r.button('#tool_redo');await r.report('paste-redo-'+j)}
 return r.save()
}
async function again(r){
 const {objects}=await r.report('reopen')
 await r.shape(objects[0].attrs.id)
 await r.button('#elem_id input')
 await r.key('End');await r.key('v');await r.key('Tab')
 await r.key('End');await r.key('r');await r.key('Tab');await r.report('amend',true,true)
 return r.save('continued')
}
run(async()=>{for(const size of screens){
 const file=await flow(size,'field',change)
 if(file)await flow(size,'field-open',again,file,'dot91')
}})
