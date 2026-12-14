const { launch, screens, editor } = require('../../../replay-support/editor.cjs')
const fs = require('node:fs')
const id = process.env.RUN || 'first'
const site = process.env.SITE || '../../../app/dist/editor'
const path = require('node:path')
const dir = id
const shots = dir + '/screens'
fs.mkdirSync(shots, {recursive:true})
fs.mkdirSync('native',{recursive:true})
const fixture = 'ginkgo.svg'
const initial = 'Miiixii'
const ctrl = 'Control+z', ctrlY = 'Control+y', meta='Meta+z', metaY='Meta+y', rev='Meta+Shift+z'
const suite={}
function test(name, func) {suite[name]=func}
async function one(size,name) {
 const [w,h]=size, key=id+'-'+name+'-'+w
 const t={key,size,site,steps:[],states:[],checks:0,problems:[],errors:[],downloads:[]}
 const same=(label,a,b)=>{t.checks++;if(JSON.stringify(a)!==JSON.stringify(b))t.problems.push([label,a,b])}
 const log=(...a)=>t.steps.push(a)
 let b,e,p,k,cdp
 const fresh=async(file=fixture, target='line')=>{
   if (b) await b.close()
   b=await launch()
   e=await editor(b,site,size,t.errors)
   p=e.page;k=p.keyboard;cdp=await p.context().newCDPSession(p)
   log('new Chromium',b.version(),file,target)
   same('viewport',await p.evaluate(()=>[innerWidth,innerHeight,navigator.maxTouchPoints,devicePixelRatio]),[w,h,Number(w<600),1])
   await e.open(file,target)
   p.on('console',msg=>{const s=msg.text();if(s.startsWith('native-event '))log('browser',JSON.parse(s.slice(13)))})
   await p.evaluate(()=>{
     const input=document.querySelector('#text')
     for(const type of ['beforeinput','input','compositionstart','compositionupdate','compositionend'])input.addEventListener(type,ev=>{
       const canvas=window.svgEditor.svgCanvas
       console.log('native-event '+JSON.stringify({type,isTrusted:ev.isTrusted,data:ev.data,inputType:ev.inputType,isComposing:ev.isComposing,value:input.value,range:[input.selectionStart,input.selectionEnd,input.selectionDirection],selectedText:canvas.getSelectedElements()[0]?.textContent,undo:canvas.undoMgr.getUndoStackSize(),redo:canvas.undoMgr.getRedoStackSize()}))
     },true)
   })
 }
 const keys=async(...args)=>{log('keys',...args);for(const key of args)await k.press(key)}
 const type=async str=>{log('type',str);await k.type(str)}
 const act=async s=>{log(w<600?'tap':'click',s);await e.act(s)}
 const edit=async(target='line')=>{await act('#tool_text'); await act('#svgcontent #'+target);same('text focus',await p.evaluate(()=>document.activeElement.id),'text')}
 const pos=async(index,end=index)=>{
   const d=end<index?'Shift+ArrowLeft':'Shift+ArrowRight'
   await keys('Home',...Array(index).fill('ArrowRight'),...Array(Math.abs(end-index)).fill(d))
 }
 const ime=async(txt)=>{
   log('IME',txt)
   for (const text of ['ㄖ','ㄖㄨ'])await cdp.send('Input.imeSetComposition',{text,selectionStart:text.length,selectionEnd:text.length})
   if(txt)await cdp.send('Input.insertText',{text:txt})
   else await cdp.send('Input.imeSetComposition',{text:'',selectionStart:0,selectionEnd:0})
 }
 const shot=async label=>{let file=shots+'/'+key+'-'+label+'.png';log('screenshot',file);await p.screenshot({path:file})}
 const snap=async(label,target='line')=>{
   const row=await p.evaluate(target=>{
    const find=s=>document.querySelector(s), t=find('#text'), root=find('#svgcontent')
    const a=root.querySelector('#'+target), c=window.svgEditor.svgCanvas, u=c.undoMgr
    const i=t.selectionStart,j=t.selectionEnd
    const cursor=find('#text_cursor'), block=find('#text_selectblock')
    const n=a?.getNumberOfChars()
    const x=index=>n?(index<n?a.getStartPositionOfChar(index).x:a.getEndPositionOfChar(n-1).x):null
    const box=block?.getAttribute('d')&&block.getAttribute('display')!=='none'?block.getBBox():null
    const glyphs=Array.from({length:n||0},(_,g)=>{
      const box=a.getExtentOfChar(g)
      return [box.x,box.y,box.width,box.height,!!block?.isPointInFill(new DOMPoint(box.x+box.width/2,box.y+box.height/2))]
    })
    return {
      glyphs,blockY:box?[box.y,box.y+box.height]:null,
      input:t.value,range:[i,j],direction:t.selectionDirection,focus:document.activeElement.id,mode:c.getMode(),selected:c.getSelectedElements().filter(Boolean).map(x=>x.id),
      text:a?.textContent,spans:a?[...a.querySelectorAll('tspan')].map(x=>[x.id,x.textContent,x.getAttribute('x'),x.getAttribute('y'),x.getAttribute('dy'),x.getAttribute('fill')]):[],
      svg:[root.querySelector('#line')?.textContent,root.querySelector('#duo')?.textContent,root.querySelector('#coral')?.getAttribute('x')],
      undo:u.getUndoStackSize(),redo:u.getRedoStackSize(),next:u.getNextUndoCommandText(),
      cursor:cursor?[Number(cursor.getAttribute('x1')),cursor.getAttribute('visibility'),Number(cursor.getAttribute('y1')),Number(cursor.getAttribute('y2'))]:null,
      glyph:[x(i),x(j)],block:box?[box.x,box.x+box.width]:null
    }
   },target)
   t.states.push({label,target,...row})
   return row
 }
 const expect=async(label,text,start,end=start,direction='forward',target='line')=>{
   const row=await snap(label,target)
   same(label+' document, input, selection, direction, focus, mode, target',[row.text,row.input,row.range,row.direction,row.focus,row.mode,row.selected],[text,text,[start,end],direction,'text','textedit',[target]])
   if(start===end&&text){
    same(label+' visible caret',[row.cursor?.[1],row.block],['visible',null])
    same(label+' glyph x',Math.abs(row.cursor?.[0]-row.glyph[0])<.025,true)
    const extent=row.glyphs[Math.min(row.glyphs.length-1,start)]
    same(label+' caret y and height',Math.abs(row.cursor[2]-extent[1])<.025&&Math.abs(row.cursor[3]-extent[1]-extent[3])<.025,true)
   }
   if(start!==end){
    same(label+' hidden caret',row.cursor?.[1],'hidden')
    const boxes=row.glyphs.slice(start,end)
    const near=(a,b)=>Math.abs(a-b)<.025
    same(label+' selection left',near(row.block?.[0],Math.min(...boxes.map(b=>b[0]))),true)
    same(label+' selection right',near(row.block?.[1],Math.max(...boxes.map(b=>b[0]+b[2]))),true)
    same(label+' selection y and height',near(row.blockY?.[0],Math.min(...boxes.map(b=>b[1])))&&near(row.blockY?.[1],Math.max(...boxes.map(b=>b[1]+b[3]))),true)
    same(label+' covered glyphs',row.glyphs.map(b=>b[4]),row.glyphs.map((b,i)=>i>=start&&i<end))
   }
   return row
 }
 const save=async(label,target='line')=>{
   const row=await snap(label+' pre-save',target)
   const f='native/'+key+'-'+label+'.svg'
   await p.locator('#tool_open').waitFor({state:'hidden'})
   const title=await e.save(f)
   log('Save As',f,title)
   t.downloads.push({file:f,title,svg:row.svg,target,text:row.text})
   return f
 }
 try{await fresh();await suite[name]({w,h,log,same,fresh,keys,type,act,edit,pos,ime,shot,snap,expect,save,page:()=>p,session:()=>cdp})
 }catch(err){t.driver=err.stack;if(p&&!p.isClosed())try{await shot('driver')}catch{}}
 finally{if(b)await b.close();fs.writeFileSync(dir+'/'+key+'.json',JSON.stringify(t,null,1)+'\n')}
 console.log(key,t.checks,'checks',t.problems.length,'problems',JSON.stringify(t.problems.slice(0,2)),t.errors.length,'errors',t.downloads.length,'downloads',t.driver?.slice(0,190)||'')
 return t
}
test('branch',async({edit,pos,type,keys,expect,same,act,save,fresh,shot,ime})=>{
 await edit();await pos(2)
 let a=await expect('in identical run',initial,2)
 await type('i');await expect('inserted','Miiiixii',3)
 await pos(6);await type('Q');await expect('type after moving','MiiiixQii',7)
 await keys('Home',ctrl);await expect('undo second','Miiiixii',6)
 await keys('End',meta);let u=await expect('undo first',initial,2)
 same('undo twice',[u.undo,u.redo],[a.undo,2])
 await keys(metaY);await expect('redo first','Miiiixii',3)
 await keys('Control+Shift+z');await expect('redo second','MiiiixQii',7)
 await keys(ctrl);await type('9');let z=await expect('new branch','Miiiix9ii',7)
 same('prior branch removed',z.redo,0)
 await keys(ctrlY);await expect('no redo','Miiiix9ii',7)
 await keys(ctrl,ctrlY);await expect('new branch redone','Miiiix9ii',7)
 await shot('branch')
 await act('#tool_select')
 let f=await save('branch')
 await fresh(f);await edit();await pos(2)
 await ime('如');await keys(ctrl,rev);await type('7')
 await expect('fresh process continuation','Mi如7iiix9ii',4)
 await act('#tool_select');await save('continued')
})
test('backward',async({edit,pos,type,keys,expect,same,act,save,ime,shot})=>{
 await edit();await pos(5,2)
 const z=await expect('reverse select',initial,2,5,'backward')
 await ime(null)
 let c=await expect('cancel selection',initial,2,5,'backward')
 same('cancel no history',[c.undo,c.redo],[z.undo,z.redo])
 await type('R');await expect('replacement','MiRii',3)
 await keys(ctrl);await expect('reverse undo',initial,2,5,'backward')
 await shot('reverse')
 await keys('Shift+ArrowLeft');await expect('extend selection',initial,1,5,'backward')
 await keys(metaY);await expect('redo after moving','MiRii',3)
 await keys(meta);await ime('如');await expect('composition replaces','Mi如ii',3)
 await keys(meta);await expect('undo preedit as one',initial,2,5,'backward')
 await keys(rev);await expect('redo preedit','Mi如ii',3)
 await type('8');await expect('immediate continuation','Mi如8ii',4)
 await act('#tool_select');await save('reverse')
})
test('erase',async({edit,pos,type,keys,expect,same,act,save})=>{
 await edit();await pos(3);await keys('Backspace');await expect('backspace','Miixii',2)
 await keys(ctrl);await expect('undo backspace',initial,3)
 await keys(ctrlY);await expect('redo backspace','Miixii',2)
 await keys('Delete');await expect('delete','Mixii',2)
 await keys(ctrl);await expect('undo delete','Miixii',2)
 await keys(metaY);await expect('redo delete','Mixii',2)
 await pos(1,4);await keys('Backspace');await expect('range backspace','Mi',1)
 await keys(meta);await expect('undo range','Mixii',1,4)
 await keys('Control+a','Delete');await expect('erase whole','',0)
 await keys(ctrl);await expect('restore whole','Mixii',0,5)
 await keys(ctrlY);await expect('redo deletion','',0)
 await type('Hi');await expect('type on empty','Hi',2)
 await act('#tool_select');await save('erase')
})
test('multiline',async({edit,pos,type,keys,expect,same,act,save,ime,shot,snap})=>{
 const r=async(label,val,idx,end=idx,dir='forward')=>expect(label,val,idx,end,dir,'duo')
 await edit('next');await pos(5,4)
 const start=await r('range tspan','SkyMint',4,5,'backward')
 await ime(null);let c=await r('cancel over tspan','SkyMint',4,5,'backward')
 same('cancel original spans',c.spans,start.spans)
 await ime('如');await r('IME in second line','SkyM如nt',5)
 await keys(ctrl)
 let u=await r('undo restores second line','SkyMint',4,5,'backward')
 same('undo original spans',u.spans,start.spans)
 await shot('undo-spans')
 await keys(rev);await r('redo merged','SkyM如nt',5)
 await type('2');await r('continue IME tspan','SkyM如2nt',6)
 await act('#tool_select');await save('multiline','duo')
})
test('toolbar',async({edit,pos,type,keys,expect,same,act,save,ime,shot,snap})=>{
 await edit();await pos(3);await ime('如')
 await expect('inserted','Mii如ixii',4)
 await act('#tool_undo')
 let u=await snap('toolbar Undo')
 same('toolbar original',u.text,initial)
 await edit();await keys('End',ctrlY);await expect('re-enter and redo','Mii如ixii',4)
 await type('4');await expect('type at restored position','Mii如4ixii',5)
 await act('#tool_select');await act('#tool_undo');await act('#tool_redo')
 same('toolbar round trip',(await snap('toolbar Redo')).text,'Mii如4ixii')
 await edit();await keys(ctrl);await expect('re-enter and undo','Mii如ixii',4)
 await keys(rev);await expect('re-enter and redo again','Mii如4ixii',5)
 await act('#tool_select');await save('toolbar')
})
test('other',async({edit,pos,type,keys,expect,same,act,save,ime,shot,snap})=>{
 await act('#svgcontent #coral');await keys('ArrowRight')
 let moved=await snap('shape motion')
 same('rect moved',moved.svg[2],'19')
 await edit();await pos(5,2);await keys(ctrl)
 const old=await expect('unrelated undo',initial,2,5,'backward')
 same('rect undo',old.svg[2],'18')
 await keys(metaY);const redo=await expect('unrelated redo',initial,2,5,'backward')
 same('rect redo',redo.svg[2],'19')
 await type('7');await expect('continued after unrelated redo','Mi7ii',3)
 await act('#tool_select');await edit('next');await pos(5);await keys(meta)
 await expect('undo another text','SkyMint',5,5,'forward','duo')
 await keys(rev);await expect('redo another text','SkyMint',5,5,'forward','duo')
 await type('3');await expect('other continuation','SkyMi3nt',6,6,'forward','duo')
 await act('#tool_select');await save('other','duo')
})
test('linebox',async({edit,pos,type,keys,expect,same,act,save,ime,shot,snap})=>{
 await edit('next')
 const r=async(label,start,end=start,d='forward')=>expect(label,'SkyMint',start,end,d,'duo')
 await pos(5);await r('second line cursor',5)
 await shot('caret')
 await type('C');await keys(ctrl);await r('second line undo',5)
 await pos(5,1);await r('two lines',1,5,'backward')
 await shot('two')
 await type('h');await keys(meta);await r('undo two lines',1,5,'backward')
 await pos(0,3);await r('first line through boundary',0,3)
 await type('Fog');await keys(ctrl,ctrl,ctrl);await r('undo first line',0,3)
 await keys(ctrlY,ctrlY,ctrlY)
 await expect('redo replacement','FogMint',3,3,'forward','duo')
 await act('#tool_select');await save('lines','duo')
})
test('drag',async({w,edit,pos,type,keys,expect,same,act,save,page,session,shot,snap,log})=>{
 await edit()
 const p=page(),cdp=session()
 const [[x,y],[u,v]]=await p.locator('#svgcontent #line').evaluate(t=>[5,2].map(i=>{
 const r=t.getExtentOfChar(i),m=t.getScreenCTM()
 const p=new DOMPoint(r.x+1,r.y+r.height/2).matrixTransform(m);return [p.x,p.y]
 }))
 log('drag',x,y,u,v)
 if(w<600){
  const send=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{id:1,x,y,radiusX:1,radiusY:1}]})
  await send('touchStart',x,y)
  for(let i=1;i<=9;i++)await send('touchMove',x+(u-x)*i/9,y+(v-y)*i/9)
  await send('touchEnd')
 }else{
  await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(u,v,{steps:9});await p.mouse.up()
 }
 await expect('drag backwards',initial,2,5,'backward')
 await shot('drag')
 await type('T');await expect('drag replace','MiTii',3)
 await keys(ctrl);await expect('drag undo',initial,2,5,'backward')
 await keys(rev);await expect('drag redo','MiTii',3)
 await type('7');await expect('drag continue','MiT7ii',4)
 await act('#tool_select');await save('drag')
})
test('paletteFresh',async({w,edit,pos,type,keys,expect,same,act,save,page,shot,snap,log,fresh,ime})=>{
 const from='../contract/native/replay-palette-'+w+'-export.json'
 const apply=async(color)=>{
  const p=page()
  await act('#palette-toggle')
  const [chooser]=await Promise.all([p.waitForEvent('filechooser'),act('#palette-import')])
  log('import actual file',from)
  await chooser.setFiles(path.resolve(from))
  const swatch='#palette-swatches [data-color="'+color+'"]'
  await p.locator(swatch).waitFor({state:'visible'})
  await act('#svgcontent #coral')
  await act(swatch)
  same('painted shape',(await p.locator('#svgcontent #coral').getAttribute('fill')).toUpperCase(),color)
  await act('#palette-toggle')
 }
 await apply('#C57B4F')
 await edit();await pos(5,2)
 await keys(ctrl);await expect('undo shape at text',initial,2,5,'backward')
 same('undo fill',(await page().locator('#svgcontent #coral').getAttribute('fill')).toUpperCase(),'#CE7246')
 await keys(rev);await expect('redo shape at text',initial,2,5,'backward')
 same('redo fill',(await page().locator('#svgcontent #coral').getAttribute('fill')).toUpperCase(),'#C57B4F')
 await ime('如');await keys(ctrl,ctrlY);await type('X')
 await expect('edit after palette','Mi如Xii',4)
 await act('#tool_select');let f=await save('painted')
 await fresh(f);await apply('#3A8AA9')
 await edit();await pos(2);await type('Q');await keys(ctrl,rev);await type('Z')
 await expect('new Chromium after JSON and SVG','MiQZ如Xii',4)
 await shot('fresh')
 await act('#tool_select');await save('fresh')
})
test('clipboard',async({edit,pos,type,keys,expect,same,act,save})=>{
 await edit();await pos(3,5);await keys('Control+c')
 await pos(2,1);await keys('Control+v')
 await expect('paste','Mixiixii',3)
 await keys(ctrl);await expect('undo paste',initial,1,2,'backward')
 await keys(ctrlY);await expect('redo paste','Mixiixii',3)
 await pos(4,1);await keys('Control+x');await expect('cut','Mixii',1)
 await keys(ctrl);await expect('undo cut','Mixiixii',1,4,'backward')
 await keys(ctrlY);await expect('redo cut','Mixii',1)
 await type('5');await expect('cut continuation','M5ixii',2)
 await act('#tool_select');await save('clipboard')
})
;(async()=>{
 const args=process.argv.slice(2)
 const results=[]
 for(const name of args.length?args:Object.keys(suite)){
  for(const size of screens.filter(([w])=>!process.env.W||process.env.W==w))results.push(await one(size,name))
 }
 const rows=results.map(({key,size,checks,problems,driver,errors,downloads})=>({key,size,checks,problems,driver,errors,downloads}))
 fs.writeFileSync(dir+'/summary.json',JSON.stringify(rows,null,1)+'\n')
 if(results.some(t=>t.problems.length||t.errors.length||t.driver))process.exitCode=1
})()
