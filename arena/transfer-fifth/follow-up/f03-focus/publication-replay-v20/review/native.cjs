const {suite}=require('./support.cjs')
async function files(g){
 const {open,save,transfer,key,click,snap,hist,shot}=g
 await snap('blank');await open('lantern.svg');await snap('A');await hist();await snap('blank-undo');await hist(true);await snap('A-redo')
 await click('#barge');await key('ArrowRight');await snap('A-moved')
 await open('lagoon.svg');await snap('B');await shot('B');await hist();await snap('undo-A');await shot('A');const a=await save('undo-A',false);await hist(true);await snap('redo-B');await open(null);await snap('cancel');const b=await save('redo-B')
 await transfer(a,async n=>{await n.snap('fresh-A');await n.click('#barge');await n.key('ArrowRight');await n.snap('fresh-A-edited');await n.save('continued-A')})
 await transfer(b,async n=>{await n.snap('fresh-B');await n.click('#isle');await n.key('ArrowRight');await n.snap('fresh-B-edited');await n.save('continued-B',false)})
}
files.initial=null
async function idcase(g){
 const {set,click,key,snap,cycle,save,shot,transfer}=g
 await click('#mast');await set('elem_id','barge','Tab');await snap('duplicate',true);await click('#barge');await key('ArrowRight');await snap('next-duplicate')
 await click('#mast');await set('elem_id','torch','Tab');await cycle('id',true)
 await click('#barge');await key('ArrowRight');await snap('next-id')
 await click('#torch');await set('elem_class','falcon72','Enter');await cycle('class',true)
 await click('#barge');await key('ArrowRight');await snap('next-class');await set('selected_x','104','Tab');await cycle('coord',true)
 await click('#torch');await key('ArrowRight');await snap('next-coord');await set('selected_y','27','Enter');await cycle('enter-y',true)
 await shot('attrs');const f=await save('attrs');await transfer(f,async n=>{await n.snap('fresh-attrs');await n.click('#torch');await n.key('ArrowRight');await n.snap('continued')})
}
async function map(g){
 const {click,key,snap,cycle,save,shot,transfer,set,drag,loc,p,point,edit}=g
 const on=async g=>{let b=await g.loc('#map').boundingBox();await g.point(b.x+6,b.y+b.height/2+3);await g.snap('select-map',true)}
 await on(g);await key('ArrowRight');await cycle('arrow',true)
 const b=await loc('#map').boundingBox();await drag(b.x+6,b.y+b.height/2+3,b.x+17,b.y+b.height/2-5);await cycle('drag',true);await shot('drag')
 await set('selected_x','41','Tab');await cycle('X',true);await set('selected_y','258','Enter');await cycle('Y',true);const f=await save('map')
 await transfer(f,async n=>{await n.snap('fresh-map',true);await on(n);await n.key('ArrowUp');await n.snap('fresh-moved',true);await n.save('continued-map')})
}
async function tools(g){
 const {click,key,keys,snap,hist,drag,shot,loc,touch,width}=g
 await click('#mast');await key('ArrowRight');await snap('before-tab',true)
 if(touch){await drag(154,20,46,20);await snap('swipe-left');await drag(47,20,width-10,20);await snap('swipe-right');await shot('toolbar')}
 for(let i=0;i<46;i++){await key('Tab');const f=await g.p.evaluate(()=>document.activeElement?.id);if(f==='tool_undo')break}
 await snap('tab-undo');await key('Enter');await snap('enter-undo');await key('Tab');await snap('tab-redo');await key('Space');await snap('space-redo');await key('Shift+Tab');await key('Space');await snap('space-undo');await key('Tab');await key('Enter');await snap('enter-redo');await key('Escape');await snap('back');await key('ArrowRight');await snap('arrow')
 await hist();await snap('pointer-undo');await hist(true);await snap('pointer-redo');await key('ArrowRight');await snap('arrow2')
}
async function angle(g){
 const {click,set,cycle,shot,save,transfer}=g
 await click('#mast');await set('angle','27','Enter');await cycle('rotate',true);await shot('rotate');const f=await save('rotated')
 await transfer(f,async n=>{await n.click('#mast');await n.snap('fresh-angle',true);await n.set('angle','0','Enter');await n.cycle('unrotate',true);await n.save('continued')})
}
async function draw(g){
 const {tool,click,key,drag,p,snap,shot,save}=g
 const [x,y]=await p.evaluate(()=>{let t=document.querySelector('#svgcontent').getScreenCTM();return [t.e,t.f]})
 await click('#tools_rect');await drag(x+130,y+201,x+198,y+236);await snap('rectangle');await tool('line');await drag(x+120,y+241,x+188,y+270);await snap('line')
 await tool('select');await click('#mast');await p.keyboard.down('Shift');await click('#barge');await p.keyboard.up('Shift');await snap('pair');await shot('selected')
 await key('Control+g');await snap('group');await shot('group');await key('Control+Shift+g');await snap('ungroup')
 await save('tools')
}
suite({files,idcase,map,tools,angle,draw})

