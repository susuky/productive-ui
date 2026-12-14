const {run}=require('./run.cjs')
const cases=[
['rect_width','24.79mm','Enter','keys'],['rect_height','1.0982cm','Tab','insert'],['selected_x','.3125in','blur','paste'],['selected_y','10.784pt','Enter','paste'],['rect_width','4.375pc','Tab','keys'],['rect_height','20.7%','Enter','keys'],['selected_x','21.392px','Enter','keys'],['selected_y','-6.79','ArrowDown'],['selected_y','-5.96px','up'],['selected_y','0','Tab'],['selected_x','-5.75mm','Escape'],['selected_y','14.39','Enter'],['rect_width','0.79px','ArrowDown'],['rect_width','0.08mm','down'],['rect_width','-8.23','Enter'],['rect_width','0','Enter'],['rect_width','56.82','Enter'],['rect_height','17.425pt','ArrowUp'],['rect_height','8.261mm','down'],['opacity','97.4','ArrowUp'],['opacity','3.29','down'],['opacity','0','ArrowDown'],['opacity','100','up'],['opacity','61.55','Tab'],['opacity','58.71','ArrowDown'],['opacity','79.15','up'],['angle','178.73','ArrowUp'],['angle','-179.51','down'],['angle','28.63','Enter'],['angle','0','Tab'],
['rect_rx','1.057mm','Enter'],['rect_rx','.231cm','Tab','paste'],['rect_rx','.085in','blur'],['rect_rx','5.415pt','Enter','insert'],['rect_rx','.471pc','ArrowUp'],['rect_rx','3.435%','up'],['rect_rx','7.845px','ArrowDown'],['rect_rx','0.42px','down'],['rect_rx','999.92','ArrowUp'],['rect_rx','5.21','Tab']]
run('units',async a=>{
await a.open();await a.pick('ice');await a.state('base')
let sample=[3,8,12,13,15].map(i=>[i,'files/num-'+a.w+'-case'+i+'.svg'])
for(let i=16;i<cases.length;i++){
let [id,val,how,method='keys']=cases[i];a.record('test',{i,id,val,how,method})
let old=await a.state('before '+i)
if(!old.sel.includes('ice'))await a.pick('ice')
await a.field(id,val,method)
if(how==='up'||how==='down')await a.ui('#'+id+' [part~='+how+'-button]')
else if(how==='blur')await a.pick('sky')
else await a.keys(how)
await a.settle()
let now=await a.state('after '+i)
if(now.history[0]!==old.history[0]){
 if([3,8,12,13,15,19,20,22,28,35,37,38,39].includes(i))sample.push([i,await a.save('case'+i,i%2?'save':'save_as')])
 await a.undo();await a.state('undo '+i);await a.redo();await a.state('redo '+i)
}
}
await a.shot('last')
for(let [i,file] of sample){await a.init();await a.open(file,'sky');await a.pick([12,13,15,20].includes(i)?'sky':'ice');await a.state('fresh '+i);await a.keys('ArrowRight');await a.settle();await a.state('continue '+i)}
})
