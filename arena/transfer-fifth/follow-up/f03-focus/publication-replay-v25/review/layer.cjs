const {A,B,M,site,orig,screens,run,cf,write}=require('./use.cjs');
(async()=>{
await run('layer',async({Open,act,p,shot,K,type,snap,actH,cycle,dl,steps,wh,enter,L,input,mb,drag,point})=>{
await Open();let dialogs=[];p.on('dialog',async d=>{dialogs.push([d.type(),d.message(),d.defaultValue()]);await d.accept('Foam')});await act('se-text#sidepanel_handle');await act('#layer_new');await shot('new-layer');console.log(wh,dialogs,await L('#layerlist').innerText());await snap('layer',dialogs);await act('se-text#sidepanel_handle');await act('#tool_line');let b=await L('#svgcontent').boundingBox();await drag(b.x+88,b.y+75,b.x+151,b.y+84);await snap('line');await cycle('line');await dl('with-layer')
});
await run('base',async({Open,act,p,shot,K,type,snap,actH,cycle,dl,steps,wh,enter,L,input,mb,drag,point})=>{
await Open();await act('#silt');await act('#main_button');await act('#tool_editor_prefs');await shot('prefs');await L('#base_unit').selectOption('mm');await act('#tool_prefs_save');await snap('prefs');await shot('mm');await act('#silt');await enter('rect_rx','2.45');await snap('radius');await cycle('radius');await dl('radius');await act('#silt');await enter('rect_rx','8.25px','Tab');await snap('px');await cycle('px');await dl('px');
});
})()
