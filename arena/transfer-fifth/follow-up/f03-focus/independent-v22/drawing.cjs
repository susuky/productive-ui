suite(async()=>{
 await check('draw',async()=>{
 await boot(W);await snap('blank',true)
 const {x,y,width:w,height:h}=await q('#workarea').boundingBox(),cx=Math.round(x+w/2),cy=Math.round(y+h/2)
 await act('#tools_rect');await drag(cx-84,cy-62,68,51);let a=await snap('rect',true)
 await act('#tool_line');await drag(cx+22,cy-32,57,48);let b=await snap('line',true)
 await act('#tool_text');await tap(cx-60,cy+56);await type('oOOo519');await snap('typed',true);await keys('ArrowLeft','ArrowLeft','Backspace');await snap('erase');await z();await snap('restore');await zy();await snap('eraseRedo')
 await compose('ㄟ');await compose('');await snap('newCancel');await compose('ㄉ');await commit('島');await snap('isle');await compose('ㄑ');await commit('橋');await snap('bridge');await z();await snap('undoBridge');await key('Control+y');await snap('redoBridge');await type('Q');await snap('next')
 await act('#tool_select');await tap(cx-53,cy-38);await snap('picked');await attr('angle','26.75','Enter');await snap('turned');await undo();await snap('undoTurn');await redo();await snap('redoTurn')
 await tap(cx-53,cy-38);await attr('rect_width','73.5','Tab');await attr('rect_height','46.25','Enter');await snap('resized',true)
 let file=await save('created');let id=Object.keys(a.elements).find(k=>a.elements[k].tag==='rect');if(!id)throw Error('No rectangle drawn')
 await reopen(file,id);await snap('fresh');await shape(id);await key('ArrowRight');await snap('moved');await save('createdAgain','save')
 })
 await check('layer',async()=>{
 await boot(W);await open('night.svg','moon');await snap('layers0');await act('#sidepanel_handle');await calm();await snap('layers1',true);out(await inspect('[id*=layer], [id*=panel], [id*=Layer], [id*=side]'))
 })
 await check('group',async()=>{
 await boot(W);await open();await shape('barge');await shape('stern',{modifiers:['Shift']});await snap('pickedBoth');out(await inspect('[id*=group]'));await act('#tool_group_elements');await calm();await snap('grouped',true);await undo();await snap('groupUndo');await redo();await snap('groupRedo');await shape('barge');await act('#tool_ungroup');await calm();await snap('ungrouped');await save('group')
 })
})
