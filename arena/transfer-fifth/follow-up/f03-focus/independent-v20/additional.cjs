const {suite}=require('./support.cjs')
async function mapcheck(g){
 const {click,key,snap,cycle,save,shot,transfer,set,drag,loc,p,point,edit}=g
 const on=async g=>{let b=await g.loc('#map').boundingBox();await g.point(b.x+6,b.y+b.height/2+3);await g.snap('select-map',true)}
 await g.p.waitForTimeout(155);await on(g);await key('ArrowRight');await cycle('arrow',true)
 const b=await loc('#map').boundingBox();await drag(b.x+6,b.y+b.height/2+3,b.x+17,b.y+b.height/2-5);await cycle('drag',true);await shot('drag')
 await on(g);await set('selected_x','41','Tab');await cycle('X',true);await on(g);await set('selected_y','258','Enter');await cycle('Y',true);const f=await save('map')
 await transfer(f,async n=>{await n.snap('fresh-map',true);await n.p.waitForTimeout(155);await on(n);await n.key('ArrowUp');await n.snap('fresh-moved',true);await n.save('continued-map')})
}

async function layer(g){
 const {click,p,shot,snap,save,transfer,key,tool,cycle,hist}=g
 await click('#mast');await p.keyboard.down('Shift');await click('#barge');await p.keyboard.up('Shift');await click('#tool_group_elements');await snap('group');await shot('group')
 await key('ArrowDown');await snap('group-down');await hist();await snap('group-up');await hist(true);await snap('group-redown')
 await click('#mast');await g.log('options',await g.dump('[id*=group]'))
 await click('#tool_ungroup');await snap('ungroup');await shot('ungroup')
 p.removeAllListeners('dialog');p.on('dialog',async d=>{g.log('prompt',d.message());await d.accept('New Horizon')})
 await click('#sidepanel_handle');await click('#layer_new');await snap('new-layer');await shot('new-layer');await click('#sidepanel_handle');await tool('line')
 const [x,y]=await p.evaluate(()=>{let t=document.querySelector('#svgcontent').getScreenCTM();return [t.e,t.f]})
 await g.drag(x+114,y+210,x+171,y+235);await snap('line-on-layer');const f=await save('layer');await transfer(f,async n=>{await n.snap('fresh-layer');await n.click('#sidepanel_handle');await n.shot('reopen-layer')})
}
async function counts(g,useShift=false,exclude=false){
 const {click,p,snap,shot,save,hist,transfer}=g
 await click('#palette-toggle')
 if(!useShift)await click('#palette-multi')
 for(const [i,target] of (exclude?['#sail','#north','#kite','#moon','#south']:['#sail','#north','#kite']).entries()){
   if(useShift&&i)await p.keyboard.down('Shift')
   await click(target)
   if(useShift&&i)await p.keyboard.up('Shift')
   await p.waitForTimeout(100);await snap('picked-'+target)
 }
 await shot('selection');await click('#palette-swatches button:nth-child(2)');await snap('paint',true);await shot('paint')
 await hist();await snap('undo',true);await hist(true);await snap('redo',true)
 const f=await save('fills');await transfer(f,async n=>{await n.snap('fresh',true);await n.shot('fresh');await n.edit('#south');await n.keys('Home','ArrowRight');await n.type('P');await n.snap('edited');await n.key('Control+z');await n.snap('restored')})
}
async function multiColor(g){await counts(g)}
async function shiftColor(g){await counts(g,true)}
async function excludeColor(g){await counts(g,false,true)}
async function unshiftColor(g){await counts(g,true,true)}
async function focus(g){
 const {click,key,snap,hist,p}=g
 await click('#mast');await key('ArrowRight')
 for(let i=0;i<45;i++){await key('Tab');if(await p.evaluate(()=>document.activeElement.id==='tool_undo'))break}
 await key('Enter');await key('Tab');await key('Space');await key('Escape');await snap('escape',true);await key('ArrowRight');await snap('direct-arrow',true)
 await click('#mast');await key('ArrowRight');await snap('reselect-move',true);await hist();await snap('undo-touch',true);await hist(true);await snap('redo-touch',true);await click('#mast');await key('ArrowRight');await snap('touch-reselected',true)
}
suite({mapcheck,layer,multiColor,shiftColor,excludeColor,unshiftColor,focus})

