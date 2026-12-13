// Native Playwright actions via the supplied static route. Run in independent-v6/.
const {launch,editor,screens} = require('../../../replay-support/editor.cjs')
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const V={v8:'../../../reviewed-v8/site',v9:'../../../reviewed-v9/site'}
const bay='../../../independent-v5/bay.svg', coast='coast.svg'
const [run,names,vers='v8',widths='390,320,1440']=process.argv.slice(2)
const root=path.join('records',run)
fs.mkdirSync('records',{recursive:true});fs.mkdirSync(root)
const cases={}
function observe(){
  const q=id=>document.getElementById(id)
  const rect=el=>{if(!el)return null;const {x,y,width,height}=el.getBoundingClientRect();return [x,y,width,height].map(z=>Math.round(z*100)/100)}
  let curr=document.activeElement
  const focus=curr?.id||curr?.localName
  while(curr?.shadowRoot?.activeElement)curr=curr.shadowRoot.activeElement
  const t=q('tools_top'), h=q('history_panel')
  const [tx,ty,tw,th]=rect(t), [hx,hy,hw,hh]=rect(h)
  function field(k){
    const host=q(k);let node=host
    while(node?.shadowRoot){let input=node.shadowRoot.querySelector('input,elix-input,elix-number-spin-box,[id=input]');if(!input)break;node=input}
    if(!node)return null
    const [x,y,w,H]=rect(node),cy=Math.floor(y+H/2),L=Math.ceil(Math.max(x,tx,hx+hw,0)),R=Math.floor(Math.min(x+w,tx+tw,innerWidth))
    let hit=0
    if(cy>=0&&cy<innerHeight)for(let a=L;a<R;a++)if(document.elementFromPoint(a,cy)===host)hit++
    return {host:rect(host),box:rect(node),value:node.value,caret:[node.selectionStart,node.selectionEnd],hit,span:Math.max(0,R-L),scroll:node.scrollLeft}
  }
  let m=window.svgEditor.svgCanvas
  const shapes=Array.from(document.querySelectorAll('#svgcontent :is(rect,circle,ellipse,line,path,polygon,polyline,text)')).map(el=>({tag:el.localName,id:el.id,attrs:Object.fromEntries([...el.attributes].map(a=>[a.name,a.value])),text:el.textContent,screen:rect(el)}))
  const buttons=Object.fromEntries(['clone','delete','move_top','undo','redo'].map(id=>[id,rect(q('tool_'+id))]))
  return {time:performance.now(),view:[innerWidth,innerHeight],top:[tx,ty,tw,th],historyBox:[hx,hy,hw,hh],scroll:t.scrollLeft,buttons,focus,active:[curr?.localName,curr?.value,curr?.selectionStart,curr?.selectionEnd],id:field('elem_id'),cls:field('elem_class'),mode:m.getMode?.(),sel:m.getSelectedElements().filter(Boolean).map(x=>x.id),depth:[m.undoMgr.getUndoStackSize(),m.undoMgr.getRedoStackSize()],next:m.undoMgr.getNextUndoCommandText(),count:shapes.length,order:shapes.map(s=>s.id),shapes,scope:q('palette-scope')?.textContent}
}
async function runCase(b,v,size,name) {
  const [w]=size, mobile=w<600
  const key=[v,w,name].join('-'),dir=path.join(root,key)
  fs.mkdirSync(dir)
  const errors=[],log=(f,x)=>fs.appendFileSync(path.join(dir,f+'.jsonl'),JSON.stringify(x)+'\n')
  let p
  try {
    const e=await editor(b,V[v],size,errors)
    p=e.page
    const cdp=await p.context().newCDPSession(p)
    const wait=n=>p.waitForTimeout(n)
    const act=e.act, settle=e.settle, keypress=async k=>{await p.keyboard.press(k);await settle()}
    p.on('console',m=>{let s=m.text(); if(s.startsWith('observe:'))log('events',JSON.parse(s.slice(8)))})
    await p.evaluate(()=>{
      for(const type of ['touchstart','touchend','touchcancel','pointerdown','pointercancel','pointerup','click','dblclick','focusin','focusout','keydown','keyup','input','beforeinput','change','compositionstart','compositionupdate','compositionend','scroll']){
        document.addEventListener(type,e=>{
          const x=e.changedTouches?.[0]||e
          const target=e.target
          console.debug('observe:'+JSON.stringify({t:performance.now(),type:e.type,trusted:e.isTrusted,target:target.id||target.localName,inner:e.composedPath()[0]?.id,key:e.key,data:e.data,composing:e.isComposing,x:x.clientX,y:x.clientY,scroll:document.getElementById('tools_top')?.scrollLeft,focus:document.activeElement?.id}))
        },{capture:true,passive:true})
      }
    })
    const state=()=>p.evaluate(observe)
    const snap=async(label,shot=true,more={})=>{
      let s={label,...more,...await state()}
      log('steps',s)
      if(shot)await p.screenshot({path:path.join(dir,label+'.png')})
      return s
    }
    const point=async(x,y)=>{if(mobile)await p.touchscreen.tap(x,y);else await p.mouse.click(x,y);await settle()}
    const click=async sel=>{await act(sel);await settle()}
    const open=async(file=bay,id='teak',confirm=false)=>{
      await act('#main_button')
      const choice=p.waitForEvent('filechooser')
      await Promise.all([choice.then(x=>x.setFiles(path.resolve(file))),(async()=>{
        await act('#tool_open');await settle()
        const alert=p.locator('se-elix-alert-dialog')
        if(confirm){
          const ok=alert.getByRole('button',{name:'Ok',exact:true})
          await ok.waitFor({state:'visible'})
          if(mobile)await ok.tap();else await ok.click()
        }
      })()])
      await p.locator('#svgcontent #'+id).waitFor();await settle();await snap('open')
    }
    const save=async label=>{
      const svg=path.join(dir,label+'.svg')
      const filename=await e.save(svg)
      await p.locator('#tool_save_as').waitFor({state:'hidden'})
      await snap('saved-'+label,false,{filename,svg});return svg
    }
    const reopen=async(file,id)=>{
      const er=await editor(b,V[v],size,errors)
      try{await er.open(file,id);log('steps',{label:'reopened-'+path.basename(file),...await er.page.evaluate(observe)});await er.page.screenshot({path:path.join(dir,'reopened-'+path.basename(file)+'.png')})}
      finally{await er.page.context().close()}
    }
    const touch=(type,points)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points})
    async function drag(x1,y1,x2,y2,n=12,delay=16,hold=150) {
      if(mobile){
        await touch('touchStart',[{x:x1,y:y1}])
        for(let j=1;j<=n;j++){await wait(delay);await touch('touchMove',[{x:x1+(x2-x1)*j/n,y:y1+(y2-y1)*j/n}])}
        await wait(hold);await touch('touchEnd',[])
      }else{
        await p.mouse.move(x1,y1);await p.mouse.down();await p.mouse.move(x2,y2,{steps:n});await p.mouse.up()
      }
      await settle();await wait(130)
    }
    const swipe=async(label,x=w-9,end=192)=>{
      const start=await p.evaluate(([x,y])=>{let a=document.elementFromPoint(x,y);return [a?.id,a?.localName,a?.getAttribute('title')]},[x,21])
      const s=await snap(label+'-before',false,{start,from:[x,21],to:[end,21]})
      await drag(x,21,end,21)
      return snap(label,true,{start,from:[x,21],to:[end,21],priorScroll:s.scroll})
    }
    const exact=async label=>{if(mobile){await swipe(label+'-1');if(w===320)await swipe(label+'-2')}}
    const queue=async(id,label)=>{
      for(let i=1;i<=32;i++){await keypress('Tab');const s=await snap(label+'-'+i,false);if(s.focus===id)return s}
      throw Error('No natural Tab stop for '+id)
    }
    const ime=async(...phrases)=>{
      for(let text of phrases){await cdp.send('Input.imeSetComposition',{text,selectionStart:text.length,selectionEnd:text.length});await wait(30)}
      await cdp.send('Input.insertText',{text:phrases.at(-1)})
      await settle()
    }
    const showButton=async(id,label)=>{
      for(let i=0;i<7;i++){
        let s=await state(),[x,y,bw,bh]=s.buttons[id],cx=Math.floor(x+bw/2)
        if(cx>=190&&cx<w-1){
          const hit=await p.evaluate(x=>document.elementFromPoint(x,21)?.id,cx)
          if(hit==='tool_'+id)return cx
        }
        const dx=cx-(w+187)/2
        if(dx>=0)await swipe(label+'-reveal-'+i,w-9,Math.max(192,w-9-dx-15))
        else await swipe(label+'-reveal-'+i,192,Math.min(w-9,192-dx+15))
      }
      throw Error('Button unreachable '+id)
    }
    await cases[name]({p,e,w,dir,mobile,v,open,save,reopen,click,point,state,snap,settle,wait,key:keypress,shape:e.shape,drag,swipe,exact,queue,ime,showButton})
    console.log('DONE',key,errors.length)
  }catch(err){
    fs.writeFileSync(path.join(dir,'failure.txt'),String(err.stack))
    if(p){await p.screenshot({path:path.join(dir,'failure.png')}).catch(()=>{});await p.evaluate(observe).then(s=>log('steps',{label:'failed',...s})).catch(()=>{})}
    console.log('FAIL',key,err.message.slice(0,300))
  }finally{
    fs.writeFileSync(path.join(dir,'errors.json'),JSON.stringify(errors,null,2))
    if(p)await p.context().close()
  }
}
cases.swipes=async({w,open,shape,snap,exact,swipe,showButton,save})=>{
  await open();await shape('teak');await snap('selected')
  await exact('bay')
  const cx=await showButton('move_top','top')
  await swipe('move-start',cx,192)
  await save('after-swipes')
}
for(const id of ['clone','delete','move_top'])cases[id]=async({w,open,shape,snap,point,showButton,save,click})=>{
  await open();await shape('teak');await snap('selected')
  const cx=await showButton(id,'button')
  await snap('before-tap',true,{point:[cx,21]})
  await point(cx,21);await snap('tap')
  await click('#tool_undo');await snap('undo')
  await click('#tool_redo');await snap('redo')
  await save('redone')
}
cases.rename=async({open,snap,key,save,click,shape,exact,queue,wait,p,settle,reopen})=>{
  await open()
  await click('#tool_undo');await snap('undone')
  await click('#tool_redo');await snap('redone')
  await shape('lagoon');await snap('lagoon')
  await queue('elem_id','cycle');await snap('id')
  await key('Control+a');await p.keyboard.insertText('松灣5');await wait(550)
  await snap('typed');await exact('rename')
  await key('End');await snap('end')
  await key('r');await snap('next')
  await key('Tab');let s=await snap('commit');const file=await save('edited')
  await click('#tool_undo');await snap('undo')
  await click('#tool_redo');let r=await snap('redo')
  await save('redone')
  await reopen(file,s.order[0]);await reopen(path.join(path.dirname(file),'redone.svg'),r.order[0])
}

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


cases.named=async({p,e,w,v,dir,open,shape,snap,click,save,key,state,queue,settle,wait})=>{
  await open(coast,'dawn');await click('#palette-toggle');await click('#palette-new')
  async function enter(selector,text){await click(selector);await key('Control+a');await p.keyboard.insertText(text);await settle()}
  await enter('#palette-name','海岸晨色')
  await enter('[aria-label="Hex color 1"]','#3B9DB5');await click('#palette-add')
  await enter('[aria-label="Hex color 2"]','#D58435');await snap('create')
  await click('#palette-save');await snap('created')
  const transfer=p.waitForEvent('download');await click('#palette-export')
  const d=await transfer, file=path.join(dir,'coast-palette.json')
  await d.saveAs(file);await snap('palette-exported',false,{download:d.suggestedFilename()})
  await click('#palette-multi');await shape('dawn');await shape('reef');await snap('multi')
  await click('#palette-swatches button[data-color="#3B9DB5"]');await snap('filled')
  await click('#tool_undo');await snap('undone');await click('#tool_redo');await snap('redone')
  if(await p.locator('#palette-multi').getAttribute('aria-pressed')==='true')await click('#palette-multi')
  await click('#palette-toggle');await shape('shoal');await snap('switch')
  await queue('elem_id','id')
  await key('Tab');await snap('class-start')
  await key('End');await p.keyboard.insertText('淺海');await settle();await snap('class-finish');await key('Tab')
  const img=await save('named')
  const er=await editor(p.context().browser(),V[v],screens.find(([x])=>x===(w===1440?320:1440)))
  try{
    const p2=er.page
    const mark=async label=>{
      const data={label,...await p2.evaluate(observe),palette:await p2.locator('#palette-list').inputValue()}
      fs.appendFileSync(path.join(dir,'steps.jsonl'),JSON.stringify(data)+'\n')
      await p2.screenshot({path:path.join(dir,label+'.png')})
    }
    await er.open(img,'reef');await er.act('#palette-toggle');await er.settle();await mark('other-env')
    const chooser=p2.waitForEvent('filechooser');await er.act('#palette-import')
    await (await chooser).setFiles(path.resolve(file));await er.settle();await p2.waitForTimeout(200);await mark('import')
    await er.shape('shoal')
    await er.act('#palette-swatches button[data-color="#D58435"]');await er.settle();await mark('continued')
    await er.save(path.join(dir,'continued.svg'));await mark('saved-continued')
  }catch(e){await er.page.screenshot({path:path.join(dir,'other-env-failure.png')});throw e}
  finally{await er.page.context().close()}
}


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



cases.documents=async({open,shape,key,click,snap,save,reopen})=>{
 await open(coast,'dawn');await snap('first-document');await save('first-document');
 await open('second.svg','olive',true);await snap('second-document');await save('second-document');
 await click('#tool_undo');await snap('returned-first');const first=await save('undo-document');await reopen(first,'dawn');
 await click('#tool_redo');await snap('returned-second');const second=await save('redo-document');await reopen(second,'olive');
 await click('#tool_undo');await shape('dawn');await key('ArrowRight');await snap('continued-first');await save('continued-first');
 await click('#tool_undo');await snap('continued-undone');await save('continued-undone');
 await click('#tool_redo');await snap('continued-redone');await save('continued-redone');
};

;(async()=>{
 const b=await launch()
 try{for(const name of names.split(','))for(const w of widths.split(',').map(Number))for(const v of vers.split(',')){await runCase(b,v,screens.find(([x])=>x===w),name)}}
 finally{await b.close()}
})()

