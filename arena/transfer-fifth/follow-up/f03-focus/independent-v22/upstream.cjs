suite(async()=>{
 for(let id of ['swell','mast2']){
 await check(id,async()=>{
 await boot(W,true);await open();await events();await startText(id,1)
 await key('Home');await repeat('ArrowRight',id==='swell'?7:3);await repeat('Shift+ArrowRight',2);await snap(id+'-before',true)
 await type('T');await snap(id+'-next',true);await calm();await snap(id+'-after');await undo();await snap(id+'-undo');await redo();await snap(id+'-redo');await save(id)
 })
 }
 await check('opacity',async()=>{
 await boot(W,true);await open();await shape('barge')
 for(let [idx,[v,c]] of [['97.3','ArrowUp'],['2.55','down'],['67.45','ArrowDown'],['2.55','Enter'],['97.3','Tab']].entries()){
 await shape('barge');await attr('opacity',v,c,'type');await snap('op'+idx,true,{id:'opacity',v,c});await save('op'+idx)
 }
 })
 await check('size',async()=>{
 await boot(W,true);await open();await shape('barge')
 for(let [idx,[id,v,c]] of [['selected_x','-2.375','ArrowDown'],['rect_rx','1.37mm','Enter'],['rect_height','0.372','ArrowDown'],['rect_width','0.42px','down']].entries()){
 await attr(id,v,c);await snap('size'+idx,false,{id,v,c})
 }
 await save('sizes')
 })
 await check('docs',async()=>{await boot(W,true);await open();await open('night.svg','moon');await snap('second');await open(null,null);await snap('cancel');await save('afterCancel')})
})
