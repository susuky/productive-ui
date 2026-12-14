const {run}=require('./run.cjs')
run('base',async a=>{
 await a.open();await a.pick('ice');await a.ui('#main_button');await a.ui('#tool_editor_prefs');await a.settle();await a.ui('#base_unit');await a.keys('Home','ArrowDown','ArrowDown','Enter');await a.settle()
 a.record('unit',{value:await a.p.locator('#base_unit').inputValue()})
 await a.ui('#tool_prefs_save');await a.settle();await a.pick('ice');await a.state('mm')
 for(let [val,key] of [['1.949','Enter'],['5.78px','Tab'],['.037in','ArrowUp'],['1.78mm','up'],['3.024%','Enter']]){
  await a.field('rect_rx',val);if(key==='up')await a.ui('#rect_rx [part~=up-button]');else await a.keys(key);await a.settle();await a.state('set '+val);await a.undo();await a.state('undo '+val);await a.redo();await a.state('redo '+val);await a.pick('ice')
 }
 await a.shot('base');let file=await a.save('mm')
 await a.init();await a.open(file);await a.pick('ice');await a.state('fresh')
})
