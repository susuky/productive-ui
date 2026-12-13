
cases.pure=async({open,click,snap,save,reopen})=>{
  await open();await click('#tool_undo');await snap('undo')
  await save('undone-open');await click('#tool_redo');await snap('redo');await save('redone')
}
cases.onlyswipe=async({open,shape,exact,save,snap,click})=>{
  await open();await shape('teak');await snap('selected');await exact('gesture')
  await save('after-swipes');await click('#tool_undo');await snap('recovery-undo');await save('undo')
}
for(const id of ['move_top','clone','delete','swipe'])cases['clean_'+id]=async({w,open,shape,snap,point,drag,swipe,save,click,p})=>{
  await open();await shape('teak');await snap('selected')
  const target=id==='swipe'?'move_top':id
  let s,cx
  for(let i=0;i<3;i++){
    s=await snap('nav-'+i,false)
    cx=Math.floor(s.buttons[target][0]+16)
    if(cx<=w-5&&cx>=192)break
    const start=w-9,last=Math.max(192,start-(cx-((w+187)/2))-15)
    const node=await p.evaluate(x=>document.elementFromPoint(x,1)?.id,start)
    await drag(start,1,last,1)
    await snap('nav-'+i+'-end',false,{start:node,from:[start,1],to:[last,1]})
  }
  const hit=await p.evaluate(x=>document.elementFromPoint(x,21)?.id,cx)
  await snap('before-action',true,{hit,cx});assert.equal(hit,'tool_'+target)
  if(id==='swipe')await swipe('move-start',cx,192)
  else{await point(cx,21);await snap('tap')}
  await save('action')
  await click('#tool_undo');await snap('undo');await save('undo')
  await click('#tool_redo');await snap('redo');await save('redo')
}
cases.draw=async({w,open,shape,click,snap,state,point,key,drag,save,reopen,queue})=>{
  await open(coast,'dawn')
  await click('#tool_line');await snap('line-tool')
  let [x,y]=(await state()).shapes[0].screen
  x=Math.round(x);y=Math.round(y)
  await drag(x+8,y+135,x+154,y+144,12,16,60);await snap('draw')
  await click('#tool_select');await shape('dawn');await snap('selected')
  await key('ArrowRight');await snap('right')
  await queue('tool_undo','cycle')
  await key('Enter');await snap('enter-undo')
  await queue('tool_redo','redo-tab')
  await key('Space');await snap('space-redo')
  await shape('reef');await snap('back-on-canvas')
  await key('ArrowDown');await snap('down')
  await click('#tool_undo');await snap('undo-down')
  await click('#tool_redo');await snap('redo-down')
  const file=await save('native');await reopen(file,'reef')
}
cases.type=async({p,e,mobile,open,snap,key,save,click,shape,exact,queue,wait,settle,reopen,ime})=>{
  await open(coast,'dawn')
  await click('#tool_undo');await click('#tool_redo');await shape('reef')
  const selected=await queue('elem_id','cycle')
  await snap('enter-id')
  await key('Tab');await snap('to-class');await key('Shift+Tab');await snap('back-id')
  await key('Control+a')
  for(const c of 'Cove'){await key(c);await snap('letter-'+c,false)}
  await wait(550);await snap('after-name')
  await exact('manual-id')
  await key('q');await snap('direct-q')
  await key('Tab');await snap('class');await key('Control+a')
  for(const c of '晨潮'){await p.keyboard.insertText(c);await settle();await snap('class-'+c)}
  await wait(550);await snap('after-class')
  await exact('manual-class')
  await p.keyboard.insertText('灣');await settle();await snap('direct-class')
  await key('Shift+Tab');await snap('again-id')
  await key('Tab');await snap('again-class')
  await key('End');await key('ArrowLeft');await key('k');await snap('middle-k')
  await key('Tab');await snap('tab-out')
  const prev=await save('part-one')
  await shape('shoal');await snap('switched')
  const f=await queue('elem_id','switch-cycle')
  await snap('switch-id')
  await key('Tab');await snap('switch-class');await key('End');await p.keyboard.insertText('礁');await settle();await snap('switch-add')
  await key('Tab');await snap('switch-out')
  const file=await save('part-two');await reopen(file,'reef')
}
cases.switch=async({p,open,snap,key,save,click,shape,exact,queue,wait,settle,reopen,ime})=>{
  await open(coast,'dawn')
  await click('#tool_undo');await click('#tool_redo');await shape('reef')
  await queue('elem_id','cycle');await key('Tab');await key('End');await key('a');await snap('first')
  await shape('shoal');await snap('switched-before-tab')
  await queue('elem_id','next');await snap('switched-id')
  await key('Tab');await key('End');await key('b');await snap('second')
  await key('Tab');await snap('commit')
  await save('switched')
}
for(const kind of ['fresh','existing'])cases[kind]=async({w,mobile,p,open,shape,key,save,click,snap,state,settle,wait,point,ime,reopen})=>{
  await open(coast,'dawn')
  const s=await state(),[x,y]=s.shapes.at(-1).screen
  await click('#tool_text');await snap('tool')
  const px=Math.round(x+(kind==='fresh'?7:32)),py=Math.round(y+(kind==='fresh'?52:12))
  if(mobile)await p.touchscreen.tap(px,py);else await p.mouse.click(px,py)
  await p.keyboard.type(kind==='fresh'?'Bay':'Z',{delay:0})
  await settle();await snap('rapid',true,{point:[px,py]})
  await ime('ㄐ','ㄐㄧㄚ','家','家灣');await snap('composed')
  await key('ArrowLeft');await key('r');await snap('next')
  await click('#tool_select');await snap('commit')
  const file=await save('typed')
  await click('#tool_undo');await snap('undone');await save('undo')
  await click('#tool_redo');await snap('redone');await save('redo')
  await reopen(file,'jetty')
}
cases.palette=async({open,shape,click,snap,state,key,save,reopen,p,settle})=>{
  await open(coast,'dawn')
  await shape('dawn');await click('#palette-toggle');await click('#palette-multi')
  await shape('reef');await snap('multi')
  await click('#palette-swatches button[data-color="#FF0000"]');await snap('filled')
  await click('#tool_undo');await snap('undone')
  await click('#tool_redo');await snap('redone')
  if(await p.locator('#palette-multi').getAttribute('aria-pressed')==='true')await click('#palette-multi')
  await click('#palette-toggle');await shape('shoal');await snap('switch')
  await key('ArrowDown');await snap('moved')
  const file=await save('painted');await reopen(file,'shoal')
}
cases.namedui=async({open,click,snap,p,dir})=>{
  await open(coast,'dawn');await click('#palette-toggle');await click('#palette-new');await snap('new')
  fs.writeFileSync(path.join(dir,'ui.txt'),await p.evaluate(()=>Array.from(document.querySelectorAll('button, input, textarea, select, dialog')).filter(x=>x.getBoundingClientRect().width>0&&!x.hasAttribute('data-color')).map(x=>x.outerHTML.slice(0,360)).join('\n')))
}

