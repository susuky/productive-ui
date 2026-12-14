const {run}=require('./lab.cjs')
run(async(go,w)=>{
for(let [type,file] of [['compact','Wren.svg'],['native','up-test-1440-native.svg'],['export','first-'+w+'-instant.svg']]){
for(let [id,index] of [['plain',6],['carmine',7],['root',5],['sure',2],['off',6]]){
await go('dbl-'+type+'-'+id,async({open,log,p,hit,k,ime,save,shot,act,undo,redo})=>{
await open(file);await hit(id,index,2,.72);await log('dbl-entry');await k.type('Qa');await log('typed');await k.press('ArrowLeft');await ime('橋');await ime('日');await log('ime2');await k.press('Control+z');await log('undo');await k.press('Control+y');await log('redo');await k.press('Control+z');await k.press('Control+Shift+z');await log('redoShift');await k.type('B');await log('immediate');await k.press('Shift+ArrowLeft');await k.press('Shift+ArrowLeft');await log('backwards');await ime('ㄎㄧ',false);await log('cancel');await k.type('W');await log('afterCancel');await k.press('Control+z');await log('afterUndo');await k.press('Control+Shift+z');await log('afterRedo');if(id==='off'||id==='plain')await shot('typed');await save('a',id!=='carmine');await k.type('2');await log('afterSave');await k.press('Control+z');await log('undoSave');await k.press('Control+y');await log('redoSave');await k.type('u');await log('continued');await save('b',false);if(type==='compact'&&id==='plain')await shot('afterSave')
})
}
for(let [id,idx] of [['plain',5],['root',6],['off',7]]){
await go('text-'+type+'-'+id,async({open,act,hit,glyph,log,k,shot,drag,save,p})=>{await open(file);await act('#tool_text');await hit(id,idx,1,.2);await log('single');await k.press('Home');await k.press('End');await k.press('ArrowLeft');await k.press('ArrowRight');await log('navigation');await hit(id,2,1,.77);await log('right');await hit(id,idx,2,.2);await log('double');if(type==='native')await shot('word');await k.type('A');await log('replaced');await k.press('Control+z');await log('undo');await hit(id,1,3,.25);await log('triple');await hit(id,idx,1,.3);await log('reset');let from=id==='root'?'carmine':id==='off'?'sure':id;await drag(...await glyph(from,3,.18),...await glyph(id,idx,.83));await log('drag');if(id!=='plain')await shot('drag');await k.press('Control+x');await log('cut');await k.press('Control+v');await log('pasted');await k.press('Control+z');await k.press('Control+z');await log('restore');await drag(...await glyph(id,idx,.83),...await glyph(from,3,.18));await log('reverse');await k.type('K');await log('reverseType');await k.press('Control+z');await log('reverseUndo');await k.type('G');await k.press('Control+y');await log('branch');await save('drag')})
}
}
await go('continued',async({open,hit,k,log,save})=>{await open('dbl-native-off-'+w+'-b.svg');await hit('off',3,2,.18);await k.type('P');await log('fresh');await save('reopen')})
})
