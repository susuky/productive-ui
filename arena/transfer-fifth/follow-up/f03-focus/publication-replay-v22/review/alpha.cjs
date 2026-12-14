suite(async()=>{for(let [n,[v,c]] of [['0.85','ArrowDown'],['98.9','up'],['2.55','down'],['47.5','ArrowUp']].entries()){
 await check('value'+n,async()=>{
 await boot(W);await open();await shape('barge');await attr('opacity',v,c);await snap(n+'-commit',true,{id:'opacity',v,c});await undo();await snap(n+'-undo');await redo();await snap(n+'-redo');await shape('barge');await snap(n+'-choose',true)
 let f=await save('opacity'+n);await reopen(f);await shape('barge');await snap(n+'-fresh',true)
 })
}})
