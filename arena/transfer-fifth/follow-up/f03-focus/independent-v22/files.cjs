suite(async()=>{
 await check('docs',async()=>{
 await boot(W);await snap('blank');await open();await snap('first');await undo();await snap('unopen');await save('blankBack','save');await redo();await snap('reopen');await save('firstBack')
 await open('night.svg','moon');await snap('night',true);await save('night','save');await undo();await snap('back',true);await save('back','save');await redo();await snap('again',true);await save('again');await open(null,null);await snap('cancel');let file=await save('cancelled')
 await reopen(file,'moon');await snap('fresh');await shape('moon');await key('ArrowRight');await snap('newChange');await save('newChange','save')
 })
 await check('ids',async()=>{
 await boot(W);await open();await shape('barge');await attr('elem_id','stern','Enter');await snap('duplicate');await attr('elem_id','Fluke47','Tab');await snap('id')
 await undo();await snap('idUndo');await redo();await snap('idRedo');await shape('Fluke47');await attr('elem_class','amber delta','Enter');await snap('class')
 await undo();await snap('classUndo');await redo();await snap('classRedo');await shape('stern');await key('ArrowDown');await snap('otherNudge')
 await shape('Fluke47');await attr('selected_x','17.25','Tab');await snap('x');await shape('stern');await key('ArrowRight');await snap('nudge2')
 await shape('Fluke47');await attr('selected_y','8.25','Enter');await snap('y');await startText('shell');await type('B9');await snap('nextType');let f=await save('ids');await reopen(f,'Fluke47');await snap('idsReload')
 })
 await check('toolbar',async()=>{
 await boot(W);await open();await shape('barge');await key('ArrowRight');await key('ArrowDown');await snap('start')
 if(mob){await drag(146,19,-114,0);await snap('swipe',true);await drag(122,19,182,0);await snap('backSwipe',true)}
 let tab=async name=>{let visited=[];for(let n=0;n<90;n++){let a=await active();visited.push(a);if(a.startsWith('tool_'+name))return visited;await key('Tab')}throw Error('Tab '+name+JSON.stringify(visited).slice(0,220))}
 let tabs=await tab('undo');await snap('tabUndo',true,{tabs});await key('Enter');await snap('enterU');await key('Space');await snap('spaceU');await tab('redo');await key('Space');await snap('spaceR');await key('Enter');await snap('enterR');await key('Escape');await snap('escape')
 await shape('barge');await key('ArrowUp');await snap('afterEsc');await undo();await snap('ptrUndo');await redo();await snap('ptrRedo')
 })
 await check('coords',async()=>{
 await boot(W);await open();await shape('net',{position:{x:5,y:12}});await key('ArrowRight');await snap('netRight',true)
 await undo();await snap('netUndo');await redo();await snap('netRedo')
 let box=await q('#net').boundingBox();await drag(box.x+4,box.y+11,26,-7);await snap('drag',true);await undo();await snap('dragUndo');await redo();await snap('dragRedo')
 await shape('net',{position:{x:5,y:12}});await attr('selected_x','23.5','Tab');await snap('netX');await undo();await snap('netXUndo');await redo();await snap('netXRedo')
 let f=await save('net');await reopen(f);await snap('netReopened');await shape('net',{position:{x:5,y:12}});await key('ArrowDown');await snap('freshNudge');await save('netFinal','save')
 for(let id of ['swell','mast2']){
 await startText(id);await snap(id+'-start');await keys('Home','ArrowRight','End','ArrowLeft','ArrowRight');await snap(id+'-navigation');await type('n');await snap(id+'-type');await z();await snap(id+'-undo');await act('#tool_select')
 }
 })
})
