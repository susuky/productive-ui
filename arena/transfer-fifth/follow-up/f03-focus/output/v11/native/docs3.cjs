process.on('unhandledRejection',e=>{console.log('event rejection',e.message)})
const {suite,by}=require('./h2.cjs')
suite('doc3',{
async files(d){
 const {state,choose,undo,redo,tap,key,fresh,settle,ok}=d
 const save=async(tag,as)=>{const file=await d.save(tag,as);await d.p.locator('#tool_save').waitFor({state:'hidden'});await d.inspect(tag+'-done');return file}
 const blank=await state('blank');await choose('Cove.svg');const a=await state('A')
 const ua=await undo('blank-again');await save('blank-save');await save('blank-as',true)
 const ra=await redo('redoA');await save('cove-save');await save('cove-as',true)
 await tap('#svgcontent #bar');await key('ArrowDown');await settle();const a2=await state('A-edited')
 await choose('Grove.svg','box');const b=await state('B')
 const ub=await undo('back-to-A');await save('back-save');await save('back-as',true)
 const rb=await redo('redoB');await save('grove-save');const bs=await save('grove-as',true)
 for(let [tag,x,y] of [['blank',blank,ua],['A',a,ra],['edited A',a2,ub],['B',b,rb]]){ok('restore '+tag,JSON.stringify([x.file,x.layers,x.size,x.shape.map(s=>s.rect)])===JSON.stringify([y.file,y.layers,y.size,y.shape.map(s=>s.rect)]),[x.file,y.file,x.size,y.size])}
 await tap('#main_button');const choice=d.p.waitForEvent('filechooser');await tap('#tool_open');await(await choice).setFiles([]);await settle();const bc=await state('cancel')
 ok('cancel',bc.file===b.file&&bc.undo===b.undo&&by(bc,'box'),bc.file)
 await fresh();await choose(bs,'box');await tap('#svgcontent #box');await key('ArrowLeft');const moved=await state('fresh-move');ok('continue',by(moved,'box').rect[0]===19,by(moved,'box').rect);await save('reedited')
}
},[[1440,900]])
