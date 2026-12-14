const {A,B,M,site,orig,screens,run,cf,write}=require('./use.cjs');
(async()=>{
for(let [label,cmd,mod,redo,exit] of [['activeAs','#tool_save_as','Control','y',false],['activeSave','#tool_save','Meta','Shift+z',false],['left','#tool_save_as','Control','Shift+z',true],['activeSaveZ','#tool_save','Control',null,false]]){
await run(label,async({Open,act,p,shot,K,type,snap,actH,dl})=>{
await Open(M);await act('#tool_text');await act('#cedar');await K('End');await K('Shift+ArrowLeft');await snap('range');await type('q');await snap('committed');if(exit){await K('Escape');await act('#tool_select');await snap('explicit exit')}
await dl('before',cmd);await snap('saved');await actH(mod+'+z','undo');if(redo)await actH(mod+'+'+redo,'redo');await type('ke');await snap('direct ke');await shot('ke');await dl('direct');await act('#tool_text');await act('#tidal',{position:{x:46,y:35}});await K('End');await type('go');await snap('reenter go');await dl('reenter');
},[screens[0]])}})()
