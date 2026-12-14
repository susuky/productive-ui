const {run,e}=require('./run.cjs')
const enter=async(a,id)=>{if(a.m){await a.ui('#tool_text');let b=await a.p.locator('#'+id).boundingBox();await a.point(b.x+7,b.y+9);await a.settle()}else await a.dbl(id);if(await a.p.evaluate(()=>document.activeElement.id!=='text'))throw Error('text not focused')}
const events=async a=>a.p.evaluate(()=>{for(let n of ['compositionstart','compositionupdate','compositionend','beforeinput','input','paste','cut']) document.querySelector('#text').addEventListener(n,e=>console.log('review-ime '+JSON.stringify([e.type,e.inputType,e.data,e.isComposing,e.target.selectionStart,e.target.selectionEnd,e.target.selectionDirection,e.target.value])))})
module.exports={enter,events}
if(require.main===module)run('touch',async a=>{
let obj='foam';const s=async t=>{await a.settle();return a.state(t,obj)}
await a.open();await events(a);await enter(a,obj);await s('entry')
await a.keys('Home','ArrowRight','ArrowRight');await s('repeat-position')
await a.type('O');await s('repeat-one');await a.keys('Control+z');await s('undo-one');await a.keys('Control+y');await s('redo-one')
await a.keys('ArrowLeft','Backspace');await s('mid-backspace');await a.keys('Control+z');await s('undo-delete')
await a.type('KE');await s('branch');await a.keys('Control+y');await s('no-redo')
await a.keys('Home','ArrowRight','Shift+ArrowRight','Shift+ArrowRight');await s('forward')
await a.type('Z');await s('replace');await a.keys('Control+z');await s('undo-forward');await a.keys('Control+Shift+z');await s('redo-forward')
await a.keys('End','Shift+ArrowLeft','Shift+ArrowLeft','Shift+ArrowLeft');await s('reverse');await a.keys('Control+x');await s('cut');await a.keys('Control+z');await s('undo-cut')
await a.keys('Home','ArrowRight','Control+v');await s('paste');await a.keys('Control+z');await s('undo-paste');await a.keys('Control+y');await s('redo-paste')
await a.keys('End','ArrowLeft','Shift+ArrowLeft','Shift+ArrowLeft');await s('ime-before');await a.ime('ㄌ');await a.ime('ㄌㄤ');await s('ime-pending');await a.ime('');await s('ime-cancelled');await a.shot('cancelled')
await a.type('M');await s('cancel-continued');await a.keys('Control+z');await s('undo-cancel-continued')
await a.ime('ㄅ');await a.commit('波');await s('commit-1');await a.ime('ㄌ');await a.commit('浪');await s('commit-2')
await a.keys('Control+z');await s('undo-2');await a.keys('Control+z');await s('undo-1');await a.keys('Control+y');await s('redo-1');await a.keys('Control+Shift+z');await s('redo-2')
await a.type('xy');await s('continue-after-redo');await a.keys('Control+z');await s('undo-continue');await a.keys('Escape')
await a.undo();await s('toolbar-undo');await enter(a,obj);await a.keys('Control+y');await s('reenter-redo');await a.type('9');await s('post-reenter');await a.keys('Escape')
const file=await a.save('ime');await a.init();await a.open(file);await enter(a,obj);await a.keys('End');await a.type('47');await s('fresh-edit');await a.keys('Escape');await a.save('continued','save')
},e.screens.slice(1))
