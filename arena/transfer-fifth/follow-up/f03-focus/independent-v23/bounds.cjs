const {run}=require('./run.cjs')
run('bounds',async a=>{
await a.open()
for(let [key,val] of [['ArrowDown','2.017'],['up','98.325'],['ArrowUp','100'],['down','0'],['Enter','-1.27'],['Tab','108.12'],['Escape','67.422'],['blur','43.719']]){
 await a.pick('ice');await a.state('before '+val);await a.field('opacity',val,'paste')
 if(['up','down'].includes(key))await a.ui('#opacity [part~='+key+'-button]');else if(key==='blur')await a.pick('sky');else await a.keys(key)
 await a.settle();let now=await a.state('after '+val)
 if(['ArrowDown','up','blur'].includes(key)){await a.undo();await a.state('undo '+val);await a.redo();await a.state('redo '+val)}
}
await a.pick('ice');let f=await a.save('opacity');await a.init();await a.open(f);await a.pick('ice');await a.state('fresh')
await a.field('opacity','71.247');await a.keys('ArrowDown');await a.settle();await a.state('change');await a.save('more')
})
