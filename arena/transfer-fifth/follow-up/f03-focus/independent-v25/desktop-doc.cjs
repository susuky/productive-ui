const {A,B,M,site,orig,screens,run,cf,write}=require('./use.cjs');
const {resolve}=require('path'),fs=require('fs');
(async()=>{
await run('doc',async({Open,act,p,shot,K,snap,actH,dl,steps})=>{
await snap('blank');await Open();await dl('A','#tool_save');await actH('u','blank undo');await dl('blank');await actH('r','A redo');await dl('Aredo');await p.locator('#tool_open').waitFor({state:'hidden'});await Open(B);await shot('B');await dl('B');await actH('u','back A');await dl('Aback','#tool_save');await actH('r','back B');await dl('Bback','#tool_save');
await p.locator('#tool_open').waitFor({state:'hidden'});await act('#main_button');let fc=p.waitForEvent('filechooser');await act('#tool_open');await (await fc).setFiles([]);await snap('empty chooser');await dl('cancel');await act('#mint');await K('ArrowDown');await snap('continue');await dl('next')
},[screens[0]]);
if(false)await run('prop',async({Open,act,p,shot,K,type,snap,actH,cycle,dl,steps,wh,enter,L,input,mb,drag})=>{
await Open();await act('#silt');await snap('target');
if(mb){await drag(265,20,73,20,10);await snap('swipe');await shot('swipe')}
for(let [f,t1,t2,key,m] of [['elem_id','jetty29','dock33','Enter','Control'],['elem_class','coral','seagrass','Tab','Control'],['elem_id','gale47','eddy19','Tab','Meta'],['elem_class','sandwave','rainfall','Enter','Meta']]){
let tag=t1+'-'+m;await enter(f,t1,key);await act(input(f));await K(m+'+a');await snap(tag+' range');await type(t2);await K(key);await snap(tag+' replaced');await cycle(tag);await act('#cape');await K('ArrowRight');await snap(tag+' other');await act('#svgcontent > g > rect');await snap(tag+' reselect');
}
await enter('elem_id','cape');await snap('duplicate');await shot('duplicate');await enter('selected_y','123','Tab');await snap('y 123');await cycle('y 123');await act('#cape');await K('ArrowRight');await snap('move path');await enter('elem_class','kelp');await snap('new class');await dl('fields');await actH('Control+z','z after save');await actH('Control+Shift+z','redo after save');await dl('fields2','#tool_save')
});
if(false)await run('draw',async({Open,act,p,shot,K,type,snap,actH,cycle,dl,steps,wh,enter,L,input,mb,drag,point})=>{
await Open();await act('#tools_rect');let b=await L('#svgcontent').boundingBox(),x=b.x,y=b.y;await drag(x+100,y+142,x+158,y+175);await snap('rectangle');await shot('rect');await act('#tool_line');await drag(x+117,y+194,x+195,y+135);await snap('line');await shot('line');await act('#tool_select');await act('#silt');await enter('angle','27.5');await snap('rotate');await cycle('rotate');await dl('rotate');await act('#silt');await act('#cape',{modifiers:['Shift']});await snap('pair');await shot('pair');if(wh[0]===1440)console.log(await L('se-button:visible').evaluateAll(es=>es.map(e=>e.id)));await act('#tool_group_elements');await snap('group');await K('ArrowDown');await snap('down');await act('#tool_ungroup');await snap('ungroup');await cycle('ungroup');await dl('draw');await act('se-text#sidepanel_handle');await shot('panel');if(wh[0]===1440)console.log(await L('[id*=layer]:visible').evaluateAll(es=>es.map(e=>[e.id,e.localName,e.title])));
await act('#layer_new');await shot('new-layer');console.log(await L('input:visible').evaluateAll(es=>es.map(e=>[e.id,e.value]).slice(-5)));await K('Control+a');await type('Foam');await K('Enter');await snap('layer');await shot('layer');await dl('with-layer')
});
if(false)await run('key',async({Open,act,p,shot,K,snap,actH,dl})=>{
await Open();await act('#silt');await K('ArrowRight');await snap('move');let start='';for(let i=1;i<75;i++){await K('Tab');start=await p.evaluate(()=>document.activeElement.id);if(start==='tool_undo')break}await snap('tab to '+start);if(start!=='tool_undo')return;await actH('Enter','undo Enter');await actH('Tab','next');await actH('Space','redo Space');await actH('Shift+Tab','prev');await actH('Space','undo Space');await actH('Tab','next2');await actH('Enter','redo Enter');await actH('Escape','return');await actH('ArrowDown','down');await shot('focus');await dl('keys')
})
})()
