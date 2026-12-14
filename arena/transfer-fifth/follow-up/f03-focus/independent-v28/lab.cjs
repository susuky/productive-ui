const {launch,editor,selection,snapshot,screens,editorContext,openEditorPage}=require('../replay-support/editor.cjs')
const fs=require('fs'),path=require('path');process.chdir(__dirname)
const site=path.resolve('../reviewed-v28/site'),up=path.resolve('../../../../../../arena/transfer-fifth/inputs/svg-palettes/app/dist/editor')
const state=async p=>p.evaluate(()=>{
let D=document,d=q=>D.querySelector(q),c=svgEditor.svgCanvas,area=d('#svgcontent'),t=d('#text'),u=c.undoMgr
let tag=e=>e?.id||e?.localName, attrs=e=>Object.fromEntries([...e.attributes].filter(x=>!['style','xmlns','overflow'].includes(x.name)).map(x=>[x.name,x.value]))
let objs=[...area.querySelectorAll('g,rect,path,circle,line,text,tspan,ellipse')].map(e=>{let o={el:e.localName,...attrs(e)},b=e.getBoundingClientRect();if(e.matches('text,tspan'))o.text=e.textContent;if(e.matches('text,tspan,rect,path,circle'))o.color=getComputedStyle(e).fill;if(e.matches('g.layer'))o.layer=e.firstElementChild?.textContent; o.box=[b.x,b.y,b.width,b.height].map(x=>+x.toFixed(2));return o})
let focus=D.activeElement, nested=focus.shadowRoot?.activeElement
let pal=d('#palette-list')
return {time:performance.now(),size:[innerWidth,innerHeight],name:d('#title_panel')?.textContent.trim(),canvas:attrs(area),mode:c.getMode(),selected:c.getSelectedElements().filter(Boolean).map(tag),history:[u.getUndoStackSize(),u.getRedoStackSize(),u.getNextUndoCommandText(),u.getNextRedoCommandText()],focus:[tag(focus),tag(nested),nested?.value,nested?.selectionStart,nested?.selectionEnd],entry:[t.value,t.selectionStart,t.selectionEnd,t.selectionDirection],cursor:[...document.querySelectorAll('#selectorParentGroup rect,#selectorParentGroup line')].filter(e=>e.id?.includes('text')||e.id?.includes('cursor')||e.id?.includes('selblock')).map(attrs),palette:[pal?.value,[...d('#palette-swatches')?.children??[]].map(e=>e.innerText.trim()).slice(0,7)],objs}
})
const session=async(browser,size,name,opts={})=>{
let w=size[0],prefix=name+'-'+w,mobile=w<600,errors=[],logs=[],evs=[],files=[],failed=[],context=await editorContext(browser,opts.up?up:site,size,errors)
const {page:p,act,settle}=await openEditorPage(context);p.setDefaultTimeout(3200)
const k=p.keyboard,cdp=await context.newCDPSession(p),loc=q=>p.locator(q)
await p.evaluate(()=>{for(let type of ['beforeinput','input','compositionstart','compositionupdate','compositionend','keydown','keyup','change','click','dblclick','touchstart','touchend','focusin','focusout','copy','paste','cut','pointerdown','pointerup'])document.addEventListener(type,e=>{let t=e.composedPath()[0],item=[Math.round(performance.now()),e.type,e.isTrusted,e.target.id||e.target.localName,t?.id,e.key??e.data??e.detail,e.inputType,e.ctrlKey,e.shiftKey,t?.value?.slice?.(0,90),t?.selectionStart,t?.selectionEnd,t?.selectionDirection,e.clientX??e.changedTouches?.[0]?.clientX,e.clientY??e.changedTouches?.[0]?.clientY];console.debug('WRENEVENT '+JSON.stringify(item))},{capture:true,passive:true})})
p.on('console',m=>{if(m.text().startsWith('WRENEVENT '))evs.push(JSON.parse(m.text().slice(10)))})
const log=async(label,extra={})=>{let st={label,...extra,...await state(p)};logs.push(st);return st}
const shot=async label=>{await p.screenshot({path:prefix+'-'+label+'.png'})}
const tap=async(x,y,n=1,shift=false)=>{if(shift)await k.down('Shift');if(mobile){for(let i=0;i<n;i++)await p.touchscreen.tap(x,y)}else await p.mouse.click(x,y,{clickCount:n});if(shift)await k.up('Shift')}
const drag=async(x,y,x2,y2,hold=0)=>{if(!mobile){await p.mouse.move(x,y);await p.mouse.down();if(hold)await p.waitForTimeout(hold);await p.mouse.move(x2,y2,{steps:8});await p.mouse.up();return}
const t=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]})
await t('touchStart',x,y);if(hold)await p.waitForTimeout(hold);for(let i=1;i<=8;i++)await t('touchMove',x+(x2-x)*i/8,y+(y2-y)*i/8);await t('touchEnd')}
const center=async q=>{let b=await loc(q).boundingBox();return [b.x+b.width/2,b.y+b.height/2]}, obj=async(id,n=1,shift=false)=>tap(...await center('#svgcontent #'+id),n,shift)
const glyph=async(id,i,frac=.22)=>loc('#svgcontent #'+id).evaluate((e,[i,frac])=>{let c=e.getExtentOfChar(i),m=e.getScreenCTM(),v=new DOMPoint(c.x+c.width*frac,c.y+c.height*.55).matrixTransform(m);return [v.x,v.y]},[i,frac])
const hit=async(id,i,n=1,frac=.22,shift=false)=>tap(...await glyph(id,i,frac),n,shift)
const open=async(file='Wren.svg',first='cedar')=>{await act('#main_button');let [chooser]=await Promise.all([p.waitForEvent('filechooser'),act('#tool_open')]);await chooser.setFiles(path.resolve(file));await loc('#svgcontent #'+first).waitFor()}
const download=async(selector,tail)=>{let [d]=await Promise.all([p.waitForEvent('download'),act(selector)]),f=prefix+'-'+tail;await d.saveAs(f);files.push([f,d.suggestedFilename()]);return f}
const save=async(tail,as=true)=>{await act('#main_button');return download(as?'#tool_save_as':'#tool_save',tail+'.svg')}
const undo=async()=>act('#tool_undo'),redo=async()=>act('#tool_redo')
const ime=async(value,commit=true)=>{await cdp.send('Input.imeSetComposition',{text:value,selectionStart:value.length,selectionEnd:value.length});if(commit)await cdp.send('Input.insertText',{text:value});else await cdp.send('Input.imeSetComposition',{text:'',selectionStart:0,selectionEnd:0})}
const done=async(error)=>{if(error){failed.push(error.stack);await shot('interrupted').catch(()=>{});await log('interrupted').catch(()=>{})}
await context.close();fs.writeFileSync(prefix+'.json',JSON.stringify({size,name,errors,failed,files,logs},null,1));fs.writeFileSync(prefix+'.events.json',JSON.stringify(evs));console.log(prefix,logs.length,evs.length,'events',files.length,'files',failed[0]?.slice(0,170)||'',errors.map(x=>x.message||x.url).slice(0,2))}
return {w,mobile,p,act,loc,log,shot,tap,drag,center,obj,glyph,hit,open,download,save,undo,redo,ime,done,k,cdp,settle,context,logs,files,prefix}}
const run=async fn=>{let b=await launch();try{await Promise.all(screens.filter(z=>!process.env.W||+process.env.W===z[0]).map(async size=>{const go=async(name,test,opts={})=>{let h=await session(b,size,name,opts),e;try{await test(h)}catch(err){e=err}finally{await h.done(e)}};await fn(go,size[0],b)}))}finally{await b.close()}}
module.exports={run,session,site,up,launch,screens,state}
if(require.main===module)run(async(go,w)=>{await go('first',async({open,save,log,p,act,shot,hit,k,ime})=>{await open();let f=await save('instant');await k.press('Control+z');await log('undoOpen');await k.press('Control+y');await log('redoOpen');await hit('root',5,2);await k.type('12A');await log('immediate');await shot('direct');await act('#palette-toggle');await act('#palette-new');await shot('new');if(w===320){console.log(await p.locator('#palette-dock').evaluate(el=>el.outerHTML.slice(0,1900)));console.log(await p.evaluate(()=>[...document.querySelectorAll('dialog,[role=dialog]')].filter(x=>x.getClientRects().length).map(x=>x.outerHTML.slice(0,2400))))}});if(w===1440) await go('upstream',async({open,save,log})=>{await open();await log('open');await save('native')},{up:true})})
