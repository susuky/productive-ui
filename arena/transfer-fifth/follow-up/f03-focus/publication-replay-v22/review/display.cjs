const setBase=async unit=>{await act('#main_button');await act('#tool_editor_prefs');await calm();await q('#base_unit').selectOption(unit);await act('#tool_prefs_save');await calm()}
const cases=[['rect_rx','2.35','Enter','type'],['rect_rx','6.25px','Tab','paste'],['rect_rx','1.47mm','other','all'],['rect_rx','0.27cm','ArrowUp','type'],['rect_rx','0.132in','down','type'],['rect_rx','8.33pt','Enter','type'],['rect_rx','0.51pc','Tab','type'],['rect_rx','3.89%','Enter','type'],['rect_width','13.2mm','ArrowUp','paste'],['selected_x','-1.25','ArrowDown','type']]
suite(async()=>{for(let unit of ['mm','cm']){
 await check(unit,async()=>{
 await boot(W);await open();await shape("barge");await setBase(unit);await snap(unit+'-switch',true)
 for(let [i,[id,orig,c,m]] of cases.entries()){
 let v=unit==='cm'&&orig==='2.35'?'0.235':orig,n=unit+i
 await shape('barge');let start=await snap(n+'-prior',false,{id,v,c,m})
 await attr(id,v,c,m);let end=await snap(n+'-apply',i===0,{id,v,c,m})
 if(end.history[0]>start.history[0]){await undo();await snap(n+'-undo');await redo();await snap(n+'-redo')}
 if([0,2,4,7,9].includes(i))await save(n)
 }
 for(let i of [0,2,4,7,9]){await reopen(dir+'/'+unit+i+'.svg');await snap(unit+i+'-fresh');await shape('stern');await key('ArrowRight');await snap(unit+i+'-resume')}
 })
}})
