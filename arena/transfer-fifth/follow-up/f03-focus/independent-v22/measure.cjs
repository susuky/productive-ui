const cases=[
['selected_x','-2.375','ArrowDown','type'],['selected_x','-3.375','up','all'],['selected_x','0','Enter','type'],['selected_y','2.85mm','Tab','paste'],['rect_width','12.9%','Enter','type'],['rect_height','13.5pt','other','all'],['rect_width','0.35in','up','paste'],['rect_height','2.18pc','ArrowDown','type'],['rect_rx','1.37mm','Enter','type'],['rect_rx','0.203cm','Tab','paste'],['rect_rx','0.114in','other','all'],['rect_rx','6.17pt','ArrowUp','type'],['rect_rx','0.38pc','down','paste'],['rect_rx','3.7%','Enter','type'],['rect_rx','4.35px','ArrowDown','all'],['rect_rx','2.875','up','type'],['rect_rx','9.4mm','Escape','type'],['rect_height','0.372','ArrowDown','type'],['rect_width','0.42px','down','paste'],['rect_height','0.185mm','Enter','type'],['rect_height','-3.95','Tab','type'],['rect_height','28.375','other','type'],['angle','179.25','ArrowUp','type'],['angle','-178.5','down','all'],['angle','32.25','Enter','type'],['opacity','97.3','ArrowUp','type'],['opacity','2.55','down','type'],['stroke_width','98.375','up','type'],['stroke_width','0.285','ArrowDown','type'],['rect_rx','999.58px','up','type'],['rect_rx','0.212mm','ArrowDown','type'],['rect_rx','0','Enter','type']]
suite(async()=>{
 await boot(W);await open();await events();await snap('base',true)
 for(let [n,[id,v,c,m]] of cases.entries()){
 let label='n'+String(n).padStart(2,'0')
 await check(label,async()=>{
 if(!((await selection(p)).includes('barge')))await shape('barge')
 const before=await snap(label+'-prior',false,{id,v,c,m})
 await attr(id,v,c,m)
 const after=await snap(label+'-apply',false,{id,v,c,m})
 if(after.history[0]>before.history[0]){
 await undo();await snap(label+'-undo');await redo();await snap(label+'-redo')
 }else if(await active()!=='BODY')await key('Escape')
 if([3,7,10,13,15,18,21,24,26,28,30,31].includes(n))await save(label)
 })
 }
 await snap('end',true)
 for(let file of fs.readdirSync(dir).filter(a=>a.endsWith('.svg'))){
 await check('open-'+file,async()=>{await reopen(dir+'/'+file);await snap(file+'-reopen');await shape('barge');await key('ArrowRight');await snap(file+'-move')})
 }
})
