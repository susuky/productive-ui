const {main,save,file,open,actfield,upstream,z,y,Y}=require('./suite-b.cjs')
const fs=require('fs')
async function keyFocus(a){
 let {act,key,mark,page,swipe,mobile}=a
 await open(a);await act('#boxIris');await key('ArrowRight');await key('ArrowDown');await mark('start')
 if(mobile){await swipe([122,20],[45,20],8);await mark('swipe');await swipe([71,20],[203,20],8);await mark('return')}
 let focus=()=>page.evaluate(()=>{let act=document.activeElement,list=[];while(act){list.push(act.id||act.tagName);act=act.shadowRoot?.activeElement}return list})
 let tabs=[]
 for(let i=0;i<80;i++){await key('Tab');let f=await focus();tabs.push(f);if(f.includes('tool_undo'))break}
 await mark('tab',{tabs},true)
 if(tabs.at(-1)?.includes('tool_undo')){
 await key('Enter');await mark('enter');await key('Space');await mark('space')
 await key('Tab');await mark('nextTab');await key('Space');await mark('nextSpace');await key('Enter');await mark('nextEnter')
 await key('Escape');await mark('exit')
 }
 await act('#boxIris');await key('ArrowDown');await mark('moved');await act('#tool_undo');await mark('undo');await act('#tool_redo');await mark('redo')
 await act('#arcIris');await key('ArrowLeft');await mark('arc')
}
async function drawing(a){
 let {act,key,mark,page,swipe,loc}=a
 await act('#tools_rect');await swipe(await loc('#workarea',.18,.18),await loc('#workarea',.36,.31));await mark('box',{},true)
 await act('#tool_line');await swipe(await loc('#workarea',.48,.38),await loc('#workarea',.70,.50));let current=await mark('line',{},true)
 await act('#tool_undo');await mark('undo');await act('#tool_redo');await mark('redo')
 await act('#tool_select')
 let opts=await page.locator('#svgcontent rect, #svgcontent line').evaluateAll(els=>els.map(o=>o.id))
 if(opts.length>=2){
 await act('#'+opts[0]);await act('#'+opts[1],{modifiers:['Shift']});await mark('both')
 let btn=page.locator('#tool_group')
 if(await btn.isVisible()){await act('#tool_group');await mark('group');await key('ArrowRight');await mark('groupMove');await act('#tool_ungroup');await mark('ungroup')}
 }
 await act('#sidepanel_handle');await act('#layer_new')
 save(a.prefix+'-controls.json',await a.inspect());await mark('prompt',{},true)
 let fld=page.locator('#se-prompt-dialog input').first()
 if(await fld.isVisible()){await act('#se-prompt-dialog input');await key('Control+a');await a.type('Tidepool');await key('Enter');await mark('added',{},true);if(await fld.isVisible())await key('Escape')}
 await act('#sidepanel_handle');await mark('saved',{name:await a.svg('draw')})
}
async function recover(a){
 const {act,key,mark,page,at,svg}=a
 await open(a);await act('#boxIris')
 for(let [i,unit] of ['.475','.15mm','0.62px','0','0.17mm','1.25mm'].entries()){
 if(i>0&&!(await a.state()).sel.includes('boxIris')){let b=await page.locator('#boxIris').boundingBox();if(b?.width>0)await act('#boxIris');else{await act('#tool_undo');await act('#boxIris')}}
 await actfield(a,'rect_width',unit,null);let btn=page.locator('#rect_width button').nth(1)
 let b=await btn.boundingBox();let dis=await btn.isDisabled();await mark('draft'+i,{unit,disabled:dis})
 if(i===3)await key('Enter');else await at(Math.round(b.x+b.width/2),Math.round(b.y+b.height/2))
 await mark('step'+i,{unit,disabled:dis,display:await page.locator('#rect_width input').first().inputValue()},true)
 await mark('saved'+i,{name:await svg('width'+i)});await act('#tool_undo');let u=await mark('undo'+i);await act('#tool_redo');await mark('redo'+i)
 if(!u.shapes.boxIris){await mark('unexpected');return}
 }
}
async function history(a){
 let {act,key,mark,page,tap,glyph,type}=a
 await open(a);await act('#boxIris');await key('ArrowRight')
 await act('#palette-toggle');await act('#palette-new');await type('Clove');await act('#palette-save');await act('#palette-toggle')
 await tap(await glyph('bIris',3,.71),2);await key('Shift+ArrowLeft');await key('Shift+ArrowLeft');await mark('reverse')
 for(let [i,k] of [z,z,y,Y].entries()){await key(k);await mark('history'+i)}
 await type('K');await mark('typing');await act('#tool_undo');await mark('toolbar');await act('#tool_redo');await mark('toolbarRedo')
 await act('#tool_select');await tap(await glyph('wordIris',4,.2),2)
 await a.ime('ㄉ');await a.insert('冬');await a.ime('ㄓ');await a.insert('至');await mark('ime')
 for(let [i,k] of ['Meta+z','Meta+y','Meta+z','Meta+Shift+z'].entries()){await key(k);await mark('meta'+i)}
 await act('#tool_select');await mark('canvas')
 for(let [i,k] of ['Meta+z','Meta+y',z,Y].entries()){await key(k);await mark('outside'+i)}
 await act('#tool_text');await tap(await glyph('wordIris',2,.2));await key('Control+a');await type('lilac mist');await mark('typed')
 await act('#tool_select');await mark('export',{name:await a.svg('history')})
}
async function immediate(a){
 let {act,key,mark,svg,page}=a
 await open(a);await act('#main_button');await key('Escape');await act('#main_button')
 let on=()=>page.locator('#tool_save_as').isVisible();let visible=await on()
 try{let name=await a.download('#tool_save_as','quick.svg');await key(z);await mark('saved',{visible,name});await key(y);await mark('redone')}
 catch(e){await mark('blocked',{visible,now:await on(),error:e.stack.slice(0,350)},true);if(!await on())await act('#main_button');await mark('retry',{name:await a.download('#tool_save_as','retry.svg')})}
}
main(async(work,b,sizes)=>{for(let s of sizes){
 await work('focus',s,keyFocus)
 await work('drawing',s,drawing)
 await work('boundary',s,recover)
 await work('history',s,history)
 for(let i=0;i<3;i++)await work('menu'+i,s,immediate)
 await work('up-menu',s,immediate,{site:upstream})
}})
