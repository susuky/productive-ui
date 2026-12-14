const {run}=require('./run.cjs'),{dock,close,importPal,swatch}=require('./pal.cjs')
run('multi',async a=>{
 const s=async l=>{await a.settle();return a.state(l)}
 await a.open();await dock(a);await importPal(a,'files/pal-'+a.w+'-palette.json');await a.ui('#palette-multi');await s('start');await a.shot('multi')
 for(let id of ['ice','sun','red','sky','moon','blue','sky']){await a.pick(id);await s('toggle '+id)}
 await swatch(a,'#4281EA');await s('exclude');await a.undo();await s('undo-exclude');await a.redo();await s('redo-exclude');await a.shot('exclude')
 if(await a.p.locator('#palette-multi').getAttribute('aria-pressed')==='true')await a.ui('#palette-multi')
 await close(a);await a.pick('ice')
 for(let id of ['sun','red','sky','moon','blue','sky','sun','red','sky']){await a.pick(id,true);await s('shift '+id)}
 await dock(a);await swatch(a,'#41D7AA');await s('shiftpaint');await a.shot('shiftpaint');await a.undo();await s('undo-shift');await a.redo();await s('redo-shift');await close(a);let file=await a.save('shift')
 await a.init();await a.open(file);await s('new-shift');await a.pick('red');await a.keys('ArrowDown');await s('textmove');await a.save('moved','save')
})
