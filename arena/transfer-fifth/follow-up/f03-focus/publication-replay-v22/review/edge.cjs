const edge=[
['opacity','97.3','ArrowUp','type'],['opacity','2.55','down','type'],['opacity','95','up','paste'],['opacity','67.45','ArrowDown','all'],
['angle','179.25','ArrowUp','type'],['angle','-178.5','down','all'],['angle','32.25','Enter','type'],
['stroke_width','98.375','up','type'],['stroke_width','0.285','ArrowDown','type'],['rect_rx','999.58px','up','type'],['rect_rx','0.212mm','ArrowDown','type'],['rect_rx','0','Enter','type'],
['rect_height','0.185mm','Enter','type'],['rect_height','-3.95','Tab','type'],['rect_height','28.375','other','type'],
['rect_width','0','Enter','type'],['rect_width','-0.5mm','Enter','paste'],['rect_height','0.58','down','type'],['rect_width','0.137mm','ArrowDown','type'],
['selected_y','-4.375','ArrowUp','type'],['selected_x','-0.315cm','down','paste'],['rect_width','34.375','Escape','type'],
['angle','-179.85','ArrowDown','type'],['angle','179.85','up','type']]
suite(async()=>{for(let [n,[id,v,c,m]] of edge.entries()){
 let label='n'+String(n).padStart(2,'0')
 await check(label,async()=>{
 await boot(W);await open();await shape('barge');await events()
 const before=await snap(label+'-prior',false,{id,v,c,m})
 await attr(id,v,c,m)
 const after=await snap(label+'-apply',n<2||n===6,{id,v,c,m})
 if(after.history[0]>before.history[0]){await undo();await snap(label+'-undo');await redo();await snap(label+'-redo')}
 let f=await save(label)
 await reopen(f);await snap(label+'-reopen')
 await shape('stern');await key('ArrowRight');await snap(label+'-resume')
 })
}})
