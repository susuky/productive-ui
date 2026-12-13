import {run,snap,load,sail,act} from './base.mjs'
await run(async make=>{await Promise.all([[1240,800],[320,480]].map(async([w,h])=>{let p=await make(w,h)
try{await load(p); await sail(p); await snap(p,'sel'+w)
if(w===1240){
await sail(p,'jib',true)
let detail=()=>p.evaluate(()=>[mainsail.getAttribute("fill"),jib.getAttribute("fill"),svgEditor.svgCanvas.undoMgr.getUndoStackSize()])
console.log(await detail());await act(p,'[data-rgb="#ff7f00"]');console.log(await detail());await act(p,'#tool_undo'); console.log(await detail())}
}catch(e){console.log(e);await snap(p,'fail'+w)}}))})
