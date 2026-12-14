const {launch,editor,screens,selection,snapshot}=require('../replay-support/editor.cjs')
const fs=require('node:fs'),path=require('node:path')
const site='../reviewed-v18/site'
let b
const suite={}
const root=process.argv[2], cases=process.argv.slice(3)
fs.mkdirSync(root,{recursive:true})
async function run(size,key){
 const w=size[0],mobile=w!==1440,stem=root+'/'+w+'-'+key,errors=[],steps=[],checks=[],files=[]
 const info={w,key,size,errors,steps,checks,files}
 let p,k,s,act,settle,open,save,context
 const close=async()=>{if(context)await context.close()}
 const fresh=async(file='Dawn.svg',id='bay')=>{
  await close()
  let e=await editor(b,site,size,errors)
  ;({page:p,settle,act,open,save}=e);context=p.context();p.setDefaultTimeout(2600)
  k=p.keyboard;s=await context.newCDPSession(p)
  if(file)await open(file,id)
 }
 const el=id=>p.locator('#svgcontent #'+id)
 const hit=async (id,pos={},shift=false)=>{const opt=shift?{modifiers:['Shift']}:{};if(pos.x!=null)opt.position=pos; await act('#svgcontent #'+id,opt)}
 const tap=async(x,y)=>mobile?p.touchscreen.tap(x,y):p.mouse.click(x,y)
 const touch=async(type,x,y)=>s.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints:type==='End'?[]:[{x,y}]})
 const drag=async(x,y,dx,dy,n=9)=>{
 if(mobile){await touch('Start',x,y);for(let i=1;i<=n;i++)await touch('Move',x+dx*i/n,y+dy*i/n);await touch('End')}
 else{await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+dx,y+dy,{steps:n});await p.mouse.up()}
 }
 const shot=async name=>p.screenshot({path:stem+'-'+name+'.png'})
 const get=async label=>{
 let a=await p.evaluate(label=>{
 const c=window.svgEditor.svgCanvas, mgr=c.undoMgr, svg=document.querySelector('#svgcontent'),els={}
 for(const e of svg.querySelectorAll('rect,circle,path,line,text,tspan,g,ellipse,polygon,polyline')){
  const r=e.getBoundingClientRect(),b=e.getBBox(),style=getComputedStyle(e)
  els[e.id||e.localName+Object.keys(els).length]={attr:Object.fromEntries([...e.attributes].map(x=>[x.name,x.value])),txt:e.textContent,box:[b.x,b.y,b.width,b.height],rect:[r.x,r.y,r.width,r.height],fill:style.fill,stroke:style.stroke,glyph:e.localName==='text'?Array.from({length:e.getNumberOfChars()},(_,i)=>{const pt=e.getStartPositionOfChar(i).matrixTransform(e.getScreenCTM()).matrixTransform(svg.getScreenCTM().inverse());return [+pt.x.toFixed(3),+pt.y.toFixed(3)]}):null,geo:e.localName==='rect'?Object.fromEntries(['x','y','width','height','rx','ry'].map(k=>[k,e[k].baseVal.value])):null}
 }
 let f=document.activeElement;while(f.shadowRoot?.activeElement)f=f.shadowRoot.activeElement
 return {label,viewport:[innerWidth,innerHeight],selection:c.getSelectedElements().filter(Boolean).map(x=>x.id).sort(),focus:f.getRootNode().host?.id||f.id||f.localName,field:f.value,start:f.selectionStart,end:f.selectionEnd,undo:mgr.getUndoStackSize(),redo:mgr.getRedoStackSize(),next:mgr.getNextUndoCommandText(),els,xml:svg.outerHTML,doc:[svg.getAttribute('width'),svg.getAttribute('height')],layers:[...svg.querySelectorAll('g.layer > title')].map(e=>e.textContent),filename:document.querySelector('#title_panel p')?.innerText}
 },label); steps.push(a);return a}
 const ck=(label,pass,actual,expected)=>{checks.push({label,pass:!!pass,actual,expected});if(!pass)console.log('FAIL',stem,label,JSON.stringify({actual,expected}).slice(0,300))}
 const eq=(label,a,d)=>ck(label,JSON.stringify(a)===JSON.stringify(d),a,d)
 const closeTo=(l,a,d,t=.05)=>ck(l,Math.abs(a-d)<=t,a,d)
 const transfer=async(name,action='#tool_save_as')=>{let file=stem+'-'+name+'.svg';const suggested=await save(file,action);files.push({file,suggested,action,step:steps.at(-1).label});return file}
 const seq=async(...keys)=>{for(const key of keys)await k.press(key)}
 const undo=()=>act('#tool_undo'),redo=()=>act('#tool_redo')
 const comp=async (str,cancel=false)=>{for(const text of ['ㄧ','ㄧㄠ','ㄧㄠˇ'])await s.send('Input.imeSetComposition',{text,selectionStart:text.length,selectionEnd:text.length});if(cancel)await s.send('Input.imeSetComposition',{text:'',selectionStart:0,selectionEnd:0});else await s.send('Input.insertText',{text:str})}


 const input=id=>p.locator('#'+id+' input')
 const field=async(id,val,commit='Enter',mode='type')=>{
   const ft=input(id); await act('#'+id+' input');await seq('Control+a')
   if(mode==='paste'){await k.insertText(val);await seq('Control+a','Control+c');await k.type('0');await seq('Control+a','Control+v');eq('clipboard '+val,await ft.inputValue(),val)}
   else if(mode==='insert')await k.insertText(val);else await k.type(val)
   if(commit==='click')await hit('flag')
   else if(commit.startsWith('button'))await act('#'+id+' #'+commit.substring(6)+'Button button')
   else if(commit)await seq(commit)
 }
 const edit=async (id='pilot',pos={x:8,y:10})=>{const options=pos?{position:pos}:{};if(mobile){await act('#tool_text');await act('#svgcontent #'+id,options)}else await el(id).dblclick(options);await settle()}
 const selected=async(id='bay')=>{if(!(await selection(p)).includes(id)){await hit(id);await settle()}}
 const history=async(l,fn,src,dst)=>{
   const a=await get(l);eq(l+' result',fn(a),dst)
   await undo();const u=await get(l+' undo');eq(l+' undo',fn(u),src)
   await redo();const r=await get(l+' redo');eq(l+' redo',fn(r),dst);return r
 }
 const z='Control+z',y='Control+y',r='Control+Shift+z'
 try{
 await fresh(key==='docs'?null:'Dawn.svg'); const base=await get('initial');eq('viewport',base.viewport,size)


 if(key==='array'){
 const id='array',pt={x:5,y:14}
 const coords=s=>[0,1].map(n=>s.els[id].glyph.map(pt=>pt[n]))
 const shift=(s,x,y)=>coords(s).map((r,i)=>r.map(t=>t+(i?y:x)))
 await hit(id,pt);await seq('ArrowRight');let a=await history('key list',coords,coords(base),shift(base,1,0))
 const focus=async()=>{if(!(await selection(p)).includes(id))await hit(id,pt)}
 await focus();let [sx,sy]=a.els[id].rect;await drag(sx+5,sy+14,11,7);await settle();let d=await history('drag list',coords,coords(a),shift(a,11,7))
 await focus();await field('selected_x','88.5','Enter');let m=await history('x list',coords,coords(d),shift(d,88.5-parseFloat(d.els.array.attr.x),0))
 await focus();await field('selected_y','63.25','Tab');let t=await history('y list',coords,coords(m),shift(m,0,63.25-parseFloat(m.els.array.attr.y)))
 const file=await transfer('list');await fresh(file);eq('reopened list',coords(await get('list reopen')),coords(t));await hit(id,pt);await seq('ArrowDown');const v=await history('key after reopen',coords,coords(t),shift(t,0,1))
 await edit(id,pt);await seq('Home','ArrowRight','End','ArrowLeft','ArrowDown','ArrowUp');let n=await get('nav');eq('array nav coords',coords(n),coords(v));eq('array nav history',n.undo,v.undo)
 await seq('End');await k.type('Q');let txt=await get('type Q');eq('text list',txt.els.array.txt,'VASTQ');await seq(z);let u=await get('undo text');eq('undo text coords',coords(u),coords(v));eq('undo text',u.els.array.txt,'VAST');await seq(y);await k.type('T');eq('redo type list',(await get('again')).els.array.txt,'VASTQT')
 }
 if(['coast','birds'].includes(key)){
 const id=key,child=id==='coast'?'west':'kite',ids=id==='coast'?['coast','west','east']:['birds','kite','heron']
 const fields=t=>ids.map(i=>{const e=t.els[i];return [e?.txt,e?.attr.x,e?.attr.y,e?.attr.dy,e?.fill,e?.box,e?.glyph]})
 const text=s=>s.els[id]?.txt
 await hit(child);await seq('ArrowRight');const before=await get('right');for(let i of ids.slice(1))closeTo(i+' right',before.els[i].rect[0],base.els[i].rect[0]+1)
 await undo();eq('undo layout',fields(await get('back')),fields(base));await redo();eq('redo layout',fields(await get('again')),fields(before))
 let file=await transfer('moved');await fresh(file);const init=await get('fresh layout');eq('reopen layout',fields(init),fields(before))
 await edit(child);await seq('Home','ArrowRight','ArrowRight','End','ArrowLeft','ArrowDown','ArrowUp','Home');await seq('Escape');let nav=await get('pure nav');eq('no nav mutation',fields(nav),fields(init));eq('no nav history',nav.undo,init.undo)
 await edit(child);await seq('End');await comp('咬');let m=await get('commit');eq('multiline edit',text(m),text(init)+'咬')
 await seq(z);const u=await get('undo');eq('undo layout again',fields(u),fields(init))
 await seq('Escape');await edit(child);await seq(r);await k.type('W');let e=await get('redo and continue');eq('reenter redo',text(e),text(init)+'咬W')
 await seq(z,z);eq('undo twice',fields(await get('back twice')),fields(init))
 await seq(y,r);await k.type('R');let f=await get('redo twice');eq('redo twice',text(f),text(init)+'咬WR')
 await seq('Escape');let file2=await transfer('written');await fresh(file2);eq('reopened after text',text(await get('final')),text(f))
 }


 }catch(e){info.exception=e.stack;console.log('STOP',stem,e.message.slice(0,350));try{await get('error');await shot('error')}catch{}}
 finally{await close();fs.writeFileSync(stem+'.json',JSON.stringify(info,null,1));console.log(stem,checks.length,'checks',errors)}
}
;(async()=>{b=await launch();try{await Promise.all(screens.map(async size=>{for(let key of cases)await run(size,key)}))} finally{await b.close()}})()

