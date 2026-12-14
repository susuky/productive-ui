const {run}=require('./run.cjs'),{enter,events}=require('./touch.cjs'),{make,dock,close}=require('./pal.cjs')
run('lines',async a=>{
 await a.open();await events(a);let obj='shore'
 const s=async l=>{await a.settle();return a.state(l,obj)}
 await a.pick('ice');await a.keys('ArrowRight');await dock(a);await make(a);await close(a);await enter(a,'red')
 await a.keys('Home','ArrowRight','ArrowRight');await s('before-background')
 await a.keys('Control+z');await s('undo-palette');await a.keys('Control+z');await s('undo-ice');await a.keys('Control+y');await s('redo-ice');await a.keys('Control+Shift+z');await s('redo-palette')
 await a.keys('End','ArrowLeft','ArrowLeft','ArrowLeft');await s('second');await a.shot('second')
 await a.keys(...Array(5).fill('Shift+ArrowLeft'));await s('cross');await a.shot('cross')
 await a.ime('ㄩ');await a.ime('ㄩㄣ');await s('pending');await a.ime('');await s('cancel');await a.shot('cancel')
 await a.ime('ㄧㄠ');await a.commit('曜');await s('replaced')
 await a.keys('Control+z');await s('undo-cross');await a.keys('Control+y');await s('redo-cross');await a.keys('Control+z');await s('restored')
 await a.type('T');await s('branch');await a.keys('Control+z');await s('reset');await a.keys('Escape')
 let file=await a.save('restored')
 await a.init();await a.open(file);await events(a)
 for(let [node,hit] of [['loft','dune'],['shore','blue']]){
  obj=node;await s(node+'-orig');await enter(a,hit);await a.keys('Home','End','ArrowLeft','ArrowLeft','Shift+ArrowLeft');await s(node+'-navigation');await a.shot(node+'-second')
  await a.type('K');await s(node+'-edited');await a.keys('Control+z');await s(node+'-undo');await a.keys('Control+y');await s(node+'-redo');await a.keys('Control+z','Escape');await s(node+'-restored')
 }
 await a.save('navigated','save')
})
