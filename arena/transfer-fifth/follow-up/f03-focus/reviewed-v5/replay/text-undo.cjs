const {batch,assert}=require('./harness.cjs')
async function textUndo(c){
 const {begin,act,key,save,read,history}=c
 await begin()
 await act('#tool_text');await act('#svgcontent #pier');await key('End');await key('ArrowLeft');await key('k','insert-k')
 await act('#tool_select');await c.p.waitForTimeout(1200);await read('settled',true)
 await history('undo','undo-text',true)
 await save('after-undo')
 await history('redo','redo-text',true)
 await save('after-redo')
 await act('#tool_text');await act('#svgcontent #pier');await key('End');await key('ArrowLeft');await key('Backspace')
 await act('#tool_select');await read('recovered',true)
 const file=await save('recovered')
 await begin(file)
 await read('reopened')
}
const jobs=[]
for(const v of ['v5','v4','upstream'])for(const i of [0,1,2])jobs.push([v,i,'text-undo',textUndo])
batch(jobs)

