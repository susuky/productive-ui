import {run} from './harness.mjs'
await run(async({p,shot,tap,open,point,state,mobile})=>{
await shot('cold');await open(); await point(79,75); await shot('selected')
if(!mobile){await point(115,80,true);await shot('pair');console.log(await state());await tap('#palette #js-se-palette [data-rgb="#007fff"]');console.log(await state());await tap('#tool_undo')}
console.log(await state())
})
