const {run,e,upstream}=require('./run.cjs'),{enter}=require('./touch.cjs')
run('orig',async a=>{
 await a.open();await a.pick('ice');await a.state('start')
 for(let [id,val,key] of [['rect_width','24.79mm','Enter'],['rect_rx','1.057mm','Enter'],['opacity','97.4','ArrowUp'],['opacity','3.29','down'],['rect_height','0.79px','ArrowDown']]){
  await a.field(id,val);if(key==='down')await a.ui('#opacity [part~=down-button]');else await a.keys(key);await a.settle();await a.state(id+val)
 }
 await a.save('upstream')
 await enter(a,'red');await a.keys('Home','End','ArrowLeft');await a.settle();await a.state('nav','shore');await a.type('Q');await a.settle();await a.state('edit','shore');await a.keys('Control+z');await a.settle();await a.state('undo','shore')
},[e.screens[0]],upstream)
