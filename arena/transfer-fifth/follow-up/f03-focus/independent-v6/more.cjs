for(const mode of ['swipe','tap'])cases['fromgrid_'+mode]=async({open,shape,snap,point,swipe,save,click,p})=>{
  await open();await shape('teak');await snap('selected')
  const s=await swipe('grid',311,120)
  const cx=Math.floor(s.buttons.move_top[0]+16)
  const hit=await p.evaluate(x=>document.elementFromPoint(x,21)?.id,cx)
  await snap('before-action',true,{hit,cx});assert.equal(hit,'tool_move_top')
  if(mode==='swipe')await swipe('move-start',cx,192)
  else{await point(cx,21);await snap('tap')}
  await save('action')
  if(mode==='tap'||s.sel[0]!== (await p.evaluate(observe)).order[0]){
    await click('#tool_undo');await snap('undo');await save('undo')
    await click('#tool_redo');await snap('redo');await save('redo')
  }
}
cases.switchfield=async({open,shape,snap,key,click,queue,point,state,save,reopen})=>{
  await open(coast,'dawn');await click('#tool_undo');await click('#tool_redo');await shape('reef')
  await queue('elem_id','id');await key('Tab');await key('End');await key('a');await snap('first')
  await shape('shoal');const s=await snap('switched')
  if(s.cls.hit>40){
    const [x,y,w,h]=s.cls.box
    await point(Math.round(x+w/2),Math.round(y+h/2));await snap('tap-class')
  }else{
    await queue('elem_class','cycle');await snap('next-class')
  }
  await key('End');await key('b');await snap('typed-b');await key('Tab');await snap('committed')
  const file=await save('switch');await reopen(file,'shoal')
}

