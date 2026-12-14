const {run}=require('./kit.cjs')
run('double',{
async double(t){let {goto,snap,shot,hit,tap,pos,act,type,key,save}=t;await goto('older.svg','rise')
await t.p.evaluate(()=>{for(const e of ['dblclick','mousedown','mouseup','touchstart','touchend'])document.addEventListener(e,x=>console.debug('review:'+JSON.stringify([x.timeStamp,'原生'+e,x.isTrusted,x.target.id,x.detail])),{capture:true,passive:true})})
await act('#tool_text');await hit('pink',0,.35);await snap('初始')
for(let style of ['locator','gesture','native','mouse']){
 let [x,y]=await pos('pink',6,.4)
 if(style==='locator'){await act('#svgcontent #pink',{position:{x:40,y:9}});await act('#svgcontent #pink',{position:{x:40,y:9}})}
 if(style==='gesture'){await t.cdp.send('Input.synthesizeTapGesture',{x,y,tapCount:2,gestureSourceType:'touch'})}
 if(style==='native'){await tap(x,y);await snap('中間');await tap(x,y)}
 if(style==='mouse')await t.p.mouse.dblclick(x,y)
 await snap(style);await shot(style);await type('H');await snap(style+'字');await key('Control+z');await hit('pink',0,.2)
}
await save('test')
}},[[390,640],[320,480]])