// Native Playwright actions via the supplied static route. Run in independent-v6/.
const {launch,editor,screens} = require('../replay-support/editor.cjs')
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const V={v5:'../reviewed-v5/site',v6:'../app/dist/editor'}
const bay='../independent-v5/bay.svg', coast='coast.svg'
const [run,names,vers='v6,v5',widths='390,320,1440']=process.argv.slice(2)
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
    const open=async(file=bay,id='teak')=>{await e.open(file,id);await snap('open')}
    const save=async label=>{
      const svg=path.join(dir,label+'.svg')
      const filename=await e.save(svg)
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
;(async()=>{
 const b=await launch()
 try{for(const name of names.split(','))for(const w of widths.split(',').map(Number))for(const v of vers.split(',')){await runCase(b,v,screens.find(([x])=>x===w),name)}}
 finally{await b.close()}
})()

