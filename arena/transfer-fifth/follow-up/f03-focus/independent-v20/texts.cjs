const {suite}=require('./support.cjs')
async function word(g){
 const {edit,key,keys,type,paste,shot,snap,click,save,transfer,hist,p}=g
 await edit('#word')
 await keys('Home','ArrowRight','Shift+ArrowRight','Shift+ArrowRight');await snap('fwd',true)
 await type('aa');await snap('repeat',true)
 await key('Control+z');await snap('undo-a');await key('Control+z');await snap('undo-range',true)
 await key('Control+Shift+z');await key('Control+y');await snap('redo-both')
 await keys('End','ArrowLeft','Shift+ArrowLeft','Shift+ArrowLeft','Shift+ArrowLeft')
 await snap('reverse',true);await key('Control+x');await snap('cut',true);await key('Control+z');await snap('uncut',true)
 await key('Control+y');await snap('recut');await key('Control+v');await snap('paste-cut',true);await key('Control+z');await snap('unpaste')
 await key('Control+z');await snap('uncut-again');await paste('Plum');await snap('new-branch');await key('Control+y');await snap('redo-discarded')
 await keys('ArrowLeft','Backspace');await snap('backspace');await key('Control+z');await snap('backspace-undo');await key('Delete');await snap('delete')
 await keys('Home','ArrowRight','ArrowRight');await type('7aba');await snap('rapid');await key('Control+z');await snap('rapid-undo');await type('XY');await snap('direct-type',true);await shot('direct')
 await key('Escape');await snap('escape');const f=await save()
 await transfer(f,async n=>{await n.snap('reopen');await n.edit('#word');await n.keys('Home','ArrowRight');await n.type('V');await n.snap('continued',true);await n.key('Escape');await n.save('continued',false)})
}
async function phonetic(g){
 const {edit,key,keys,type,shot,snap,ime,commit,hist,save,transfer,click}=g
 await edit('#word');await keys('End','ArrowLeft','Shift+ArrowLeft','Shift+ArrowLeft','Shift+ArrowLeft')
 await snap('before-cancel',true);await ime('ㄌ');await ime('ㄌㄧㄣ');await snap('composing');await ime('');await snap('cancelled',true);await shot('cancelled')
 await type('Q');await snap('after-cancel-type',true);await key('Control+z');await snap('undo-type',true)
 await ime('ㄩ');await ime('ㄩㄝ');await commit('月');await snap('month');await ime('ㄏㄨㄚ');await commit('花');await snap('flower')
 await key('Control+z');await snap('undo-flower');await key('Control+y');await snap('redo-flower')
 await keys('Control+z','Control+z');await snap('reverse-restored',true);await keys('Control+Shift+z','Control+Shift+z');await snap('both-redone')
 await ime('ㄕ');await ime('');await ime('ㄓㄨ');await commit('珠');await snap('new-after-cancel',true)
 await hist();await snap('toolbar-undo');await hist(true);await snap('toolbar-redo')
 await key('Control+z');await snap('canvas-undo');await key('Control+y');await snap('canvas-redo')
 await key('Control+z');await snap('canvas-undo2');await key('Control+Shift+z');await snap('canvas-redo2')
 await edit('#word');await key('End');await ime('ㄩ');await commit('魚');await key('Control+z');await key('Escape');await edit('#word');await key('Control+Shift+z');await snap('reenter-redo',true);await type('OK');await snap('type-after-redo',true)
 await key('Escape');const f=await save('ime');await transfer(f,async n=>{await n.snap('ime-reopen');await n.edit('#word');await n.key('End');await n.ime('ㄩ');await n.commit('雨');await n.snap('ime-continued')})
}
async function rows(g){
 const {edit,key,keys,type,shot,snap,ime,commit,hist,save,transfer,click,paste}=g
 await snap('native',true);await edit('#south');await keys('Home','Shift+ArrowRight','Shift+ArrowRight','Shift+ArrowRight');await snap('top-range',true)
 await keys('Home',...Array(6).fill('ArrowRight'));await snap('middle',true);await shot('middle')
 await keys('Shift+ArrowLeft','Shift+ArrowLeft','Shift+ArrowLeft','Shift+ArrowLeft');await snap('cross',true);await shot('cross')
 await ime('ㄉㄨㄥ');await ime('');await snap('cross-cancel',true);await shot('cancel')
 await type('K');await snap('cross-write',true);await key('Control+z');await snap('cross-undo',true);await key('Control+Shift+z');await snap('cross-redo',true)
 await key('Control+z');await key('End');await keys('ArrowLeft','ArrowLeft','ArrowLeft','ArrowLeft');await snap('middle-2',true)
 await type('aa');await snap('row-repeat',true);await key('Control+z');await snap('row-unrepeat',true);await key('Control+y');await snap('row-rerepeat',true)
 await key('Escape');await edit('#drift tspan:nth-child(2)');await keys('End','ArrowLeft','ArrowLeft');await snap('dy-middle',true)
 await paste('T');await snap('dy-paste',true);await key('Control+z');await snap('dy-undo',true);await key('Control+y');await snap('dy-redo',true)
 await key('Escape');const f=await save('rows');await transfer(f,async n=>{
   await n.snap('reopen-rows',true);await n.edit('#south');await n.keys('Home','End','ArrowLeft','ArrowLeft','ArrowLeft');await n.snap('nav-x',true);await n.key('Escape')
   await n.edit('#drift tspan:nth-child(2)');await n.keys('End','Home','ArrowRight','ArrowRight','ArrowRight','ArrowRight');await n.snap('nav-dy',true);await n.type('3');await n.snap('fresh-edit',true);await n.key('Control+z');await n.snap('fresh-undo');await n.key('Control+z');await n.snap('fresh-open-undo');await n.key('Control+y');await n.snap('fresh-open-redo')
 })
}
suite({word,phonetic,rows})

