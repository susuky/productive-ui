const fs=require('node:fs'),path=require('node:path'),w=require('../replay-support/editor.cjs')
const site=path.resolve('/home/nvidia/ping/productive-ui/arena/transfer-fifth/inputs/svg-palettes/app/dist/editor'),out=process.argv[2]||'first',which=process.argv[3]?.split(',')||[],ws=process.argv[4]?.split(',').map(Number)||[1440,390,320]
const cases={},eq=(x,y)=>JSON.stringify(x)===JSON.stringify(y),near=(a,b,t=.06)=>Math.abs(parseFloat(a)-b)<t
const sw=['#0A7AA4','#D61B74','#B0B712','#622191'],rgb=c=>'rgb('+c.slice(1).match(/../g).map(x=>parseInt(x,16)).join(', ')+')'
const layout=(s,id)=>[s.ob[id]?.txt,s.ob[id]?.points,s.ob[id]?.xy,s.ob[id]?.spans], paint=(s,k)=>['r1','r2','r3'].map(id=>s.ob[id]?.[k]), bulk=(s,k)=>['mast','buoy','sloop'].map(id=>s.ob[id]?.[k])
function inspect(native) {
 const root=native?document.documentElement:document.querySelector('#svgcontent'),A=(n,k)=>n.getAttribute(k),q=x=>document.querySelector(x),h=window.svgEditor?.svgCanvas.undoMgr,act=document.activeElement,tx=q('#text'),pl=q('#palette-list')
 const ob={},ids=[]
 for(const n of root.querySelectorAll('rect,circle,path,line,text,tspan,ellipse,g,polygon,polyline')){
   const id=n.id||'_noID'+Object.keys(ob).length,tag=n.localName,style=getComputedStyle(n),t=['text','tspan'].includes(tag),b=n.getBBox(),a=Object.fromEntries(Array.from(n.attributes).filter(x=>x.name!=='style').map(x=>[x.name,x.value]))
   if(n.id)ids.push(n.id)
   ob[id]={tag,a,box:[b.x,b.y,b.width,b.height],fill:style.fill,stroke:style.stroke,sw:style.strokeWidth,visible:[style.visibility,style.display,style.opacity],parent:n.parentElement.id}
   if(t)Object.assign(ob[id],{txt:n.textContent,xy:[a.x,a.y,a.dx,a.dy],spans:[...n.children].map(c=>[c.id,c.textContent,A(c,'x'),A(c,'y'),A(c,'dy')]),points:Array.from({length:n.getNumberOfChars()},(_,j)=>{const p=n.getStartPositionOfChar(j);const c=new DOMPoint(p.x,p.y).matrixTransform(root.getScreenCTM().inverse().multiply(n.getScreenCTM()));return [c.x,c.y]})})
 }
 return {dim:[A(root,'width'),A(root,'height')],layers:[...root.querySelectorAll('g.layer > title')].map(n=>n.textContent),viewport:[innerWidth,innerHeight,devicePixelRatio,navigator.language,navigator.maxTouchPoints],duplicate:ids.filter((n,i)=>ids.indexOf(n)!==i),ob,
   ...(native?{}:{file:q('#title_panel')?.innerText.trim(),focus:act.id||act.localName,sel:window.svgEditor.svgCanvas.getSelectedElements().filter(Boolean).map(n=>n.id).sort(),undo:h.getUndoStackSize(),redo:h.getRedoStackSize(),next:h.getNextUndoCommandText(),t:[tx.value,tx.selectionStart,tx.selectionEnd],palette:pl?.value,names:[...(pl?.options||[])].map(n=>n.value),colors:[...document.querySelectorAll('#palette-swatches [data-color]')].map(n=>n.dataset.color),scope:q('#palette-scope')?.innerText,multi:q('#palette-multi')?.getAttribute('aria-pressed'),scroll:q('#tools_top').scrollLeft})
 }
}
async function scenario(browser,size,name,fn){
 const [width,height]=size,mob=width<600,base=path.resolve(out,String(width),name),errors=[],events=[],checks=[],ctxs=[],steps=[],downloads=[]
 fs.mkdirSync(base,{recursive:true})
 const file=n=>path.join(base,n),write=()=>fs.writeFileSync(file('run.json'),JSON.stringify({name,size,steps,events,checks,downloads,errors},null,1)),check=(tag,ok,actual,expected)=>{checks.push({tag,ok:!!ok,actual,expected});if(!ok)console.log('CHECK',width,name,tag,JSON.stringify(actual)?.slice(0,230),JSON.stringify(expected)?.slice(0,200));return !!ok},same=(tag,a,b)=>check(tag,eq(a,b),a,b)
 let current,serial=0
 async function start(){
 const e=await w.editor(browser,site,size,errors),{page:p,act,settle:s}=e,ctx=p.context(),k=p.keyboard,L=x=>p.locator(x),cdp=await ctx.newCDPSession(p),seq=++serial
 current=p;ctxs.push(ctx);p.setDefaultTimeout(3300)
 p.on('dialog',async d=>{events.push(['dialog',d.type(),d.message()]);if(d.type()==='prompt')await d.accept('Coral '+width);else await d.accept()})
 const SS=n=>p.screenshot({path:file(n+'.png')}),step=(...a)=>steps.push([seq,...a]),a=async(x,opt={})=>{step('act',x,opt);await act(x,opt)},key=async key=>{step('key',key);await k.press(key)},snap=async(n,ss=false)=>{const v=await p.evaluate(inspect,false);events.push({seq,n,...v});if(ss)await SS(n);return v},menu=async()=>{if(!await L('#tool_open').isVisible())await a('#main_button');await L('#tool_open').waitFor()},open=async(f='Harbor.svg',id='brick')=>{step('open',f);await menu();const [fc]=await Promise.all([p.waitForEvent('filechooser'),a('#tool_open')]);await fc.setFiles(f?path.resolve(f):[]);if(f)await L('#svgcontent #'+id).waitFor({state:'attached'});await s()},save=async(n,as=true)=>{await menu();const [d]=await Promise.all([p.waitForEvent('download'),a(as?'#tool_save_as':'#tool_save')]);const f=file(n+'.svg');await d.saveAs(f);await s();const orig=d.suggestedFilename();downloads.push({n,orig,as});return {f,orig}}
 const native=async n=>{const vctx=await browser.newContext({viewport:{width:Math.max(width,300),height:Math.max(height,220)},deviceScaleFactor:1,locale:'en-US'});try{const q=await vctx.newPage();await q.goto('data:image/svg+xml;base64,'+fs.readFileSync(file(n+'.svg')).toString('base64'));const ok=await q.evaluate(()=>document.documentElement.localName==='svg'&&!document.querySelector('parsererror'));same(n+' XML',ok,true);if(!ok)return null;const v=await q.evaluate(inspect,true);events.push({n:'XML-'+n,...v});same(n+' unique IDs',v.duplicate,[]);await q.screenshot({path:file('XML-'+n+'.png'),clip:{x:0,y:0,width:Math.min(parseFloat(v.dim[0])||width,width),height:Math.min(parseFloat(v.dim[1])||height,height)}});return v}finally{await vctx.close()}}
 const change=async(action,n,ss=false)=>{if(action.startsWith('#'))await a(action);else await key(action);await s();return snap(n,ss)},undo=(n,ss=false)=>change('#tool_undo',n,ss),redo=(n,ss=false)=>change('#tool_redo',n,ss),shape=async(id,shift=false,pos)=>{await a('#svgcontent #'+id,{...(shift?{modifiers:['Shift']}:{}),...(pos?{position:pos}:{})});await s()},sel=async(n,ids)=>{const v=await snap(n);same(n+' selection',v.sel,ids.slice().sort());return v}
 const edit=async(id,val,finish='Enter',how='type')=>{const q='#'+id+' input';let cb;if(how==='clipboard'){cb=await ctx.newPage();await cb.goto('data:text/html,<textarea></textarea>');await cb.locator('textarea').fill(val);await cb.keyboard.press('Control+a');await cb.keyboard.press('Control+c');await p.bringToFront()}await a(q);await key('Control+a');step(how,val);if(how==='clipboard')await key('Control+v');else if(how==='paste')await k.insertText(val);else await k.type(val);const draft=await L(q).inputValue();events.push({id,draft,val,how,finish});if(finish){if(finish.startsWith('#'))await a(finish);else await key(finish);await s()}if(cb)await cb.close();return draft}
 const drag=async(x,y,X,Y)=>{step('drag',x,y,X,Y);if(mob){const finger=async(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,id:1}]});await finger('touchStart',x,y);for(let j=1;j<=8;j++)await finger('touchMove',x+(X-x)*j/8,y+(Y-y)*j/8);await finger('touchEnd')}else{await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(X,Y,{steps:8});await p.mouse.up()}await s()}
 const toggle=async(on=true)=>{if(await L('#palette-dock').isVisible()!==on)await a('#palette-toggle');await s()},color=async(c,stroke=false)=>{await a('[data-color="'+c+'"]',stroke?{modifiers:['Shift']}:{});await s()},hex=async(i,c)=>L('[aria-label="Hex color '+i+'"]').fill(c),make=async (label='Jade '+width,colors=sw.slice(0,3))=>{await toggle();await a('#palette-new');await L('#palette-name').fill(label);for(let i=0;i<colors.length;i++){if(i)await a('#palette-add');await hex(i+1,colors[i])}await a('#palette-save');await s()},exp=async n=>{const [d]=await Promise.all([p.waitForEvent('download'),a('#palette-export')]);const f=file(n+'.json');await d.saveAs(f);downloads.push({n,orig:d.suggestedFilename()});const obj=JSON.parse(fs.readFileSync(f));events.push({n,obj});return {f,obj}},imp=async f=>{await toggle();const [fc]=await Promise.all([p.waitForEvent('filechooser'),a('#palette-import')]);await fc.setFiles(f);await s()}
 const point=async(id,x=.5,y=.5)=>{const b=await L(id).boundingBox();return [Math.round(b.x+b.width*x),Math.round(b.y+b.height*y)]},hit=async(x,y)=>{step('point',x,y);if(mob)await p.touchscreen.tap(x,y);else await p.mouse.click(x,y)}
 const first=await snap('initial');same('viewport '+seq,first.viewport.slice(0,4),[width,height,1,'en-US']);same('touch '+seq,first.viewport[4]>0,mob)
 return {e,p,a,s,L,k,key,cdp,snap,SS,open,save,native,change,undo,redo,shape,sel,edit,drag,toggle,color,hex,make,exp,imp,point,hit,first,step}
 }
 try{await fn({start,width,height,mob,events,file,check,same,write})}catch(err){errors.push({kind:'interrupted',message:String(err.stack).slice(0,1500)});console.log('INTERRUPTED',width,name,err.toString().slice(0,280));if(current){try{await current.screenshot({path:file('interrupted.png'),timeout:2000});events.push({n:'interrupt',...await current.evaluate(inspect,false)})}catch{}}}
 finally{write();for(const c of ctxs)await c.close();write();console.log('DONE',width,name,checks.length,checks.filter(x=>!x.ok).length,errors.length,downloads.length)}
}

cases.documents=async({start,same,check})=>{
 const {open,snap,first,save,native,undo,redo,shape,key}=await start()
 const info=v=>[v.dim,v.layers,Object.keys(v.ob).filter(n=>!n.startsWith('_')).sort()],doc=async(n,v,expected,as)=>{same(n+' canvas',info(v),info(expected));const {f,orig}=await save(n,as),xml=await native(n);same(n+' filename',orig,expected.file||'drawing.svg');if(xml)same(n+' download',info(xml),info(expected));return f}
 await open();const A=await snap('A',true);await doc('blank',await undo('blank',true),first,false);await doc('redoA',await redo('redoA'),A,true)
 await open('Loft.svg','gate');const B=await snap('B',true);await doc('undoB',await undo('undoB'),A,false);const b=await doc('redoB',await redo('redoB'),B,true);await open(null);const c=await snap('cancel',true);same('cancel',[info(c),c.undo,c.redo,c.file],[info(B),B.undo,B.redo,B.file])
 const r=await start();await r.open(b,'gate');await r.shape('gate');await r.key('ArrowLeft');const after=await r.snap('continue',true);same('continue x',after.ob.gate.a.x,'16');await r.save('continued',false);same('new context x',(await r.native('continued')).ob.gate.a.x,'16')
}
cases.mixed=async({start,width,same,check})=>{
 const t=await start(),{open,a,shape,snap,save,native,undo,redo,sel,toggle,make,color,exp,imp}=t
 await open();await shape('r2');const orig=await sel('original',['rime']);await make();const {f,obj}=await exp('jade');check('JSON name and colors',JSON.stringify(obj).includes('Jade '+width)&&sw.slice(0,3).every(x=>JSON.stringify(obj).includes(x)),obj)
 const paintEq=(tag,v,k,col)=>{same(tag+' '+k,paint(v,k),typeof col==='string'?Array(3).fill(rgb(col)):col);same(tag+' layout',layout(v,'rime'),layout(orig,'rime'))}
 await color(sw[0]);const one=await snap('single-fill',true);paintEq('single fill',one,'fill',sw[0]);paintEq('undo fill',await undo('undo-fill',true),'fill',paint(orig,'fill'));paintEq('redo fill',await redo('redo-fill'),'fill',sw[0])
 if(!(await w.selection(t.p)).includes('rime'))await shape('r2')
 await color(sw[1],true);paintEq('single stroke',await snap('single-stroke',true),'stroke',sw[1]);paintEq('undo stroke',await undo('undo-stroke'),'stroke',paint(orig,'stroke'));paintEq('redo stroke',await redo('redo-stroke'),'stroke',sw[1])
 await shape('brick');await a('#palette-multi')
 for(const [target,expected] of [['mast',['brick','crew']],['sloop',['brick','crew','sloop']],['r3',['brick','crew','sloop','rime']],['buoy',['brick','sloop','rime']],['r1',['brick','sloop']],['sloop',['brick']]]){await shape(target);await sel('multi-'+target,expected)}
 await color(sw[2]);const excluded=await snap('excluded',true);same('exclude group/path',bulk(excluded,'fill'),bulk(orig,'fill'));paintEq('exclude text',excluded,'fill',sw[0]);same('include rect',excluded.ob.brick.fill,rgb(sw[2]))
 for(const id of ['sloop','mast','r2'])await shape(id)
 await sel('multi-all',['brick','crew','sloop','rime']);await color(sw[2]);const multi=await snap('multi-fill',true);paintEq('multi fill',multi,'fill',sw[2]);same('group and path',bulk(multi,'fill'),Array(3).fill(rgb(sw[2])));const removed=await undo('multi-undo');paintEq('multi undo',removed,'fill',sw[0]);same('multi undo group path',bulk(removed,'fill'),bulk(orig,'fill'));paintEq('multi redo',await redo('multi-redo'),'fill',sw[2])
 if(await t.L('#palette-multi').getAttribute('aria-pressed')==='true')await a('#palette-multi')
 await shape('brick');for(const [id,items] of [['buoy',['brick','crew']],['r1',['brick','crew','rime']],['sloop',['brick','crew','rime','sloop']],['mast',['brick','rime','sloop']],['r3',['brick','sloop']],['sloop',['brick']]]){await shape(id,true);await sel('shift-'+id,items)}
 await color(sw[0],true);const skip=await snap('shift-exclude',true);paintEq('shift exclude',skip,'stroke',sw[1]);same('shift exclude group path',bulk(skip,'stroke'),bulk(orig,'stroke'));for(const id of ['r2','sloop','mast'])await shape(id,true);await sel('shift-all',['brick','rime','crew','sloop']);await color(sw[0],true);const end=await snap('shift-stroke',true);paintEq('shift stroke',end,'stroke',sw[0]);same('shift stroke group path',bulk(end,'stroke'),Array(3).fill(rgb(sw[0])));paintEq('shift undo',await undo('shift-undo'),'stroke',sw[1]);paintEq('shift redo',await redo('shift-redo'),'stroke',sw[0])
 const first=await save('harbour-color'),v=await native('harbour-color');paintEq('XML fill',v,'fill',sw[2]);paintEq('XML stroke',v,'stroke',sw[0])
 const x=await start();await x.open(first.f,'brick');const r=await x.snap('reopened',true);paintEq('reopen',r,'fill',sw[2]);paintEq('reopen',r,'stroke',sw[0]);await x.imp(f);const i=await x.snap('import',true);same('colors imported',i.colors,sw.slice(0,3));await x.shape('r1');await x.color(sw[1]);await x.save('repainted');const vx=await x.native('repainted');paintEq('repainted',vx,'fill',sw[1]);paintEq('repainted',vx,'stroke',sw[0]);await x.imp(f);const dup=await x.snap('conflict',true);check('duplicate name import',dup.names.length===3&&new Set(dup.names).size===3,dup.names);await x.toggle(false);await x.shape('r2');await x.key('ArrowRight');const last=await x.snap('after-move',true);check('continued editing',near(last.ob.rime.points[0][0],13),last.ob.rime.points[0])
}

cases.units=async({start,width,same,check,events})=>{
 const t=await start();await t.open();const {p,L,snap,shape,a,k,key,edit,undo,redo,save,native}=t
 const rows=[['rect_height','height','15.75px',15.75],['rect_width','width','11.43mm',43.2],['selected_y','y','0.3175cm',12],['rect_height','height','0.3125in',30],['selected_x','x','15.375pt',20.5],['rect_width','width','2.4375pc',39],['rect_height','height','17.5%',194*.175],['rect_width','width','19%',222*.19],['selected_x','x','11%',222*.11],['selected_y','y','7%',194*.07]]
 const expect=(v,k)=>v.ob.brick.box[['x','y','width','height'].indexOf(k)],chk=(n,v,k,want)=>check(n,near(expect(v,k),want),[expect(v,k),v.ob.brick.a[k]],want)
 let current=await snap('before')
 for(const [i,[field,k,val,num]] of rows.entries()){
 const tag='unit-'+i,how=['type','paste','clipboard'][i%3],finish=['Enter','Tab','#sloop'][Math.floor(i/3)%3]
 if(!current.sel.includes('brick'))await shape('brick')
 const before=await snap(tag+'-before'),draft=await edit(field,val,finish,how);same(tag+' draft',draft,val)
 const v=await snap(tag,true);chk(tag,v,k,num);same(tag+' one step',v.undo,before.undo+1)
 const b=await undo(tag+'-undo');chk(tag+' undo',b,k,expect(before,k));const r=await redo(tag+'-redo');chk(tag+' redo',r,k,num)
 const {f,orig}=await save(tag,i%2===0);same(tag+' name',orig,'Harbor.svg');const xml=await native(tag);chk(tag+' XML',xml,k,num)
 const x=await start();await x.open(f,'brick');const z=await x.snap(tag+'-reopened');chk(tag+' reopen',z,k,num);await x.p.context().close();current=await snap(tag+'-continue')
 }
}
cases.spinner=async({start,same,check})=>{
 const t=await start();await t.open();const {p,L,snap,shape,a,k,key,edit,undo,redo,save,native}=t
 for(const [i,[val,finish,expected]] of [['19.625','ArrowUp',20.625],['10.16mm','ArrowDown',37.4],['18.125px','#rect_width #upButton button',19.125],['2.25pc','#rect_width #downButton button',35],['23.47mm','Escape',null],['1','Enter',1]].entries()){
 const tag='spin-'+i
 if(!(await w.selection(p)).includes('brick'))await shape('brick');const before=await snap(tag+'-before');await edit('rect_width',val,finish);const v=await snap(tag,true),target=expected??before.ob.brick.box[2]
 check(tag,near(v.ob.brick.box[2],target),v.ob.brick.box[2],target);same(tag+' history',v.undo,before.undo+(expected==null?0:1))
 if(v.undo>before.undo){const u=await undo(tag+'-undo');check(tag+' undo',near(u.ob.brick.box[2],before.ob.brick.box[2]),u.ob.brick.box[2],before.ob.brick.box[2]);const r=await redo(tag+'-redo');check(tag+' redo',near(r.ob.brick.box[2],target),r.ob.brick.box[2],target)}
 }
 await shape('sloop');await edit('opacity','129','Enter');const max=await snap('max');check('opacity max',+max.ob.sloop.visible[2]===1,max.ob.sloop.visible)
 await edit('opacity','0','Enter');await key('ArrowDown');const min=await snap('min');check('opacity min',+min.ob.sloop.visible[2]===0,min.ob.sloop.visible)
}
cases.identity=async({start,same,check,width,mob})=>{
 const t=await start();await t.open();const {p,L,snap,shape,a,k,key,edit,undo,redo,save,native}=t
 await shape('brick');const original=await snap('old');await edit('elem_id','sloop','Enter');const duplicate=await snap('duplicate',true);same('keep ID',duplicate.sel,['brick']);same('no duplicate',duplicate.duplicate,[]);same('duplicate history',duplicate.undo,original.undo)
 const id='reed-'+width
 await edit('elem_id',id,'Tab');const renamed=await snap('renamed',true);same('new ID',renamed.sel,[id]);same('ID Tab',renamed.focus,'elem_class');const rundo=await undo('id-undo');check('ID undo',!!rundo.ob.brick&&!rundo.ob[id]);const rredo=await redo('id-redo');check('ID redo',!!rredo.ob[id]&&!rredo.ob.brick)
 await shape(id);await edit('elem_class','reef bay','Enter');const c=await snap('class');same('class',c.ob[id]?.a.class,'reef bay');same('class undo',(await undo('class-undo')).ob[id]?.a.class,undefined);same('class redo',(await redo('class-redo')).ob[id]?.a.class,'reef bay')
 await shape(id);await edit('selected_x','107.25','Tab');const x=await snap('coord-tab');same('coord tab',x.focus,'selected_y');check('typed x',near(x.ob[id]?.box[0],107.25),x.ob[id]?.box)
 await shape('sloop');const other=await snap('now-path');await key('ArrowLeft');const move=await snap('path-moved');check('move path',near(move.ob.sloop.box[0],other.ob.sloop.box[0]-1),move.ob.sloop.box)
 await edit('elem_class','hull','Tab');same('next input',(await snap('next')).ob.sloop.a.class,'hull')
 const {f}=await save('names');const q=await native('names');same('saved class',q.ob[id]?.a.class,'reef bay');same('saved second class',q.ob.sloop.a.class,'hull');const r=await start();await r.open(f,id);await r.shape(id,false,{x:38,y:10});await r.key('ArrowLeft');const n=await r.snap('renamed-moved',true);check('continue',near(n.ob[id]?.box[0],106.25),n.ob[id]?.box)
}
cases.focus=async({start,same,check,width,mob,events})=>{
 const t=await start();await t.open();const {p,L,snap,shape,a,k,key,edit,undo,redo,save,native}=t
 await shape('brick');await key('ArrowRight');await key('ArrowRight');const v=await snap('right');same('x',v.ob.brick.a.x,'14')
 if(mob){await t.drag(width-21,19,117,20);const after=await snap('swipe',true);same('swipe no command',[after.undo,after.ob.brick.a.x],[v.undo,'14']);check('scroll',after.scroll>v.scroll,[v.scroll,after.scroll])}
 const tab=async id=>{const ids=[];for(let j=0;j<45;j++){await key('Tab');const f=await p.evaluate(()=>document.activeElement.id);ids.push(f);if(f===id)break}events.push({tab:ids});return ids.at(-1)}
 same('tab undo',await tab('tool_undo'),'tool_undo');let n=await t.change('Enter','undo-key',true);same('undo focus and x',[n.focus,n.ob.brick.a.x],['tool_undo','13']);n=await t.change('Space','undo-space');same('undo focus and x 2',[n.focus,n.ob.brick.a.x],['tool_undo','12'])
 same('tab redo',await tab('tool_redo'),'tool_redo');n=await t.change('Space','redo-space');same('redo focus and x',[n.focus,n.ob.brick.a.x],['tool_redo','13']);n=await t.change('Enter','redo-key');same('redo focus and x 2',[n.focus,n.ob.brick.a.x],['tool_redo','14'])
 n=await t.change('Escape','leave');check('leave history',['body','workarea'].includes(n.focus),n.focus);if(!n.sel.includes('brick'))await shape('brick');n=await t.change('ArrowDown','down');same('arrow after escape',n.ob.brick.a.y,'10')
 const b=await undo('pointer-undo');check('pointer undo leaves toolbar',['body','workarea'].includes(b.focus),b.focus);const f=await redo('pointer-redo');check('pointer redo leaves toolbar',['body','workarea'].includes(f.focus),f.focus);if(!f.sel.includes('brick'))await shape('brick');same('arrow after pointer',(await t.change('ArrowDown','next-down')).ob.brick.a.y,'11')
}

const ime=async(t,value)=>{t.step('composition',value);await t.cdp.send('Input.imeSetComposition',{text:value,selectionStart:value.length,selectionEnd:value.length})}
const commit=async(t,value)=>{t.step('commit',value);await t.cdp.send('Input.insertText',{text:value})}
cases.fast=async({start,same,check})=>{
 const t=await start(),{open,snap,shape,L,a,k,key,point,hit,s,undo,redo}=t;await open('Loft.svg','wind')
 await a('#tool_text');await a('#wind');await key('End');await k.type('q8w7e');const fast=await snap('fast');same('existing immediate',fast.ob.wind.txt,'MILOq8w7e');same('cursor after input',fast.t[1],9)
 await key('Home');await key('ArrowRight');await key('ArrowRight');await k.type('Ji');await key('Backspace');const middle=await snap('middle',true);same('middle insert',middle.ob.wind.txt,'MIJLOq8w7e');same('middle caret',middle.t[1],3)
 await key('Escape');await a('#tool_text');const [x,y]=await point('#canvasBackground',.56,.39);await hit(x,y);await k.type('V2Z9a');const fresh=await snap('fresh',true),item=Object.values(fresh.ob).find(o=>o.tag==='text'&&o.a.id!=='wind');same('new immediate',item?.txt,'V2Z9a')
 await key('Home');await key('ArrowRight');await k.type('O');const placed=await snap('new-middle');same('new cursor',placed.ob[item?.a.id]?.txt,'VO2Z9a');await key('Escape');const b=await undo('new-undo');check('new undo',b.ob[item?.a.id]?.txt!=='VO2Z9a',b.ob[item?.a.id]?.txt);const r=await redo('new-redo');same('new redo',r.ob[item?.a.id]?.txt,'VO2Z9a');await t.save('fast-text');const xml=await t.native('fast-text');same('saved rapid',xml.ob[item?.a.id]?.txt,'VO2Z9a')
}
for(const mod of ['Control','Meta'])cases['ime-'+mod]=async({start,same,check,events})=>{
 const t=await start(),{open,snap,a,k,key,s,undo,redo}=t;await open('Loft.svg','wind')
 await a('#tool_text');await a('#wind');await key('End');const orig=await snap('before');same('text focus',orig.focus,'text')
 await ime(t,'ㄊ');await ime(t,'ㄊㄞ');await ime(t,'');const cancelled=await snap('cancel');same('cancel',[cancelled.ob.wind.txt,cancelled.undo,cancelled.t[1]],['MILO',orig.undo,4])
 await ime(t,'ㄏ');await ime(t,'ㄏㄞˇ');await commit(t,'海');await ime(t,'ㄈ');await ime(t,'ㄈㄥ');await commit(t,'風')
 const two=await snap('two',true);same('two commits',[two.ob.wind.txt,two.undo,two.t[1]],['MILO海風',orig.undo+2,6])
 const command=async(prefix,key,txt,count)=>{const v=await t.change(mod+'+'+key,prefix+'-'+key+'-'+events.length);same(prefix+' '+key,[v.ob.wind?.txt,v.undo],[txt,orig.undo+count]);return v}
 for(const place of ['input','canvas']){
 if(place==='canvas'){await key('Escape');await a('#tool_select');await t.shape('wind');await snap('canvas')}
 for(const redoKey of ['y','Shift+z']){
 const b=await command(place,'z','MILO海',1)
 events.push({afterUndoFocus:b.focus})
 const r=await command(place,redoKey,'MILO海風',2)
 events.push({afterRedoFocus:r.focus})
 }}
 const u=await undo('toolbar-undo');same('toolbar undo',u.ob.wind?.txt,'MILO海');const u2=await undo('toolbar-undo-all');same('toolbar undo first',u2.ob.wind?.txt,'MILO');await redo('toolbar-redo-first');same('toolbar redo',(await redo('toolbar-redo')).ob.wind?.txt,'MILO海風')
 await t.save('ime');const xml=await t.native('ime');same('IME XML',xml.ob.wind?.txt,'MILO海風')
}
cases.glyphs=async({start,same,check,events})=>{
 const t=await start(),{p,open,a,snap,shape,key,edit,undo,redo,point,drag,save,native}=t;await open();await shape('trail',false,{x:6,y:11});const base=await snap('before');same('select glyph',base.sel,['trail']);const points=base.ob.trail.points
 const compare=(tag,v,X,Y)=>{const actual=v.ob.trail.points,exp=points.map(([x,y])=>[x+X,y+Y]);check(tag,actual.length===exp.length&&actual.every(([x,y],j)=>near(x,exp[j][0])&&near(y,exp[j][1])),actual,exp);same(tag+' characters',v.ob.trail.txt,'DUNES')}
 const select=async()=>{if(!(await w.selection(p)).includes('trail'))await shape('trail',false,{x:6,y:11})}
 await key('ArrowRight');const m=await snap('right');compare('right',m,1,0);compare('right undo',await undo('right-undo'),0,0);compare('right redo',await redo('right-redo'),1,0);await select()
 const b=await t.L('#trail').boundingBox(),x=Math.round(b.x+6),y=Math.round(b.y+11);await drag(x,y,x+18,y-14);const d=await snap('drag',true);const [sx,sy]=d.ob.trail.points[0],dx=sx-points[0][0],dy=sy-points[0][1];check('drag moved',dx>5&&dy< -3,[dx,dy]);compare('drag glyphs',d,dx,dy);if(d.undo>m.undo){compare('drag undo',await undo('drag-undo'),1,0);compare('drag redo',await redo('drag-redo'),dx,dy)}
 await select();const prior=await snap('before-x'),xp=parseFloat(await t.L('#selected_x input').inputValue());await edit('selected_x',String(xp+7),'Enter');const after=await snap('x',true);compare('x field',after,dx+7,dy);compare('x undo',await undo('x-undo'),dx,dy);compare('x redo',await redo('x-redo'),dx+7,dy)
 await select();const yp=parseFloat(await t.L('#selected_y input').inputValue());await edit('selected_y',String(yp+8),'Tab');const yy=await snap('y');compare('y field',yy,dx+7,dy+8);compare('y undo',await undo('y-undo'),dx+7,dy);compare('y redo',await redo('y-redo'),dx+7,dy+8)
 const {f}=await save('positions');compare('saved',await native('positions'),dx+7,dy+8);const r=await start();await r.open(f,'trail');compare('reopen',await r.snap('positions-reopen',true),dx+7,dy+8);await r.shape('trail',false,{x:6,y:11});await r.key('ArrowDown');compare('continue',await r.snap('continue'),dx+7,dy+9);await r.save('positions2',false);compare('continued XML',await r.native('positions2'),dx+7,dy+9)
}
for(const [id,target] of [['bank','b1'],['moss','m2'],['trail','trail']])cases['text-'+id]=async({start,same,check,file})=>{
 const t=await start();await t.open();const v=await t.snap('source');await t.a('#tool_select');fs.copyFileSync('Harbor.svg',file('untouched.svg'));const ref=await t.native('untouched');const {f}=await t.save('roundtrip');const xml=await t.native('roundtrip');same('native layout',layout(xml,id),layout(ref,id))
 const r=await start();await r.open(f,id);const orig=await r.snap('opened');same('reopen layout',layout(orig,id),layout(v,id))
 const focus=async()=>{await r.a('#tool_text');await r.a('#'+target,id==='trail'?{position:{x:6,y:11}}:{})}
 await focus();for(const key of ['End','ArrowLeft','Home','ArrowRight','End','ArrowLeft'])await r.key(key)
 const nav=await r.snap('navigation',true);same('focus',nav.focus,'text');same('navigation glyphs',layout(nav,id),layout(v,id));same('navigation history',[nav.undo,nav.redo],[orig.undo,orig.redo]);await r.key('Escape');const out=await r.snap('leave');same('leave layout',layout(out,id),layout(v,id));same('leave history',out.undo,orig.undo)
 await focus();await r.key('Home');await r.key('ArrowRight');await r.k.type('Q');const changed=await r.snap('typed',true);const text=orig.ob[id].txt;same('real edit',changed.ob[id].txt,text.slice(0,1)+'Q'+text.slice(1));same('edit step',changed.undo,orig.undo+1);await r.key('Escape');const restored=await r.undo('undo',true);same('restore original layout',layout(restored,id),layout(orig,id));const redone=await r.redo('redo');same('redo real edit',redone.ob[id].txt,changed.ob[id].txt);await r.undo('restored');await r.save('restored');same('restored XML',layout(await r.native('restored'),id),layout(ref,id))
}

cases.bounds=async({start,events,same,check})=>{
 const t=await start();await t.open();const {p,L,snap,shape,a,k,key,edit,undo,redo,save,native}=t
 await shape('brick');events.push(await L('#rect_width elix-number-spin-box, #opacity elix-number-spin-box').evaluateAll(ns=>ns.map(n=>n.outerHTML)))
 const get=(v,key)=>key==='rect_width'?v.ob.brick.box[2]:+v.ob.brick.visible[2]*100
 for(const [i,[field,val,finish,want]] of [['rect_width','1','ArrowDown',1],['rect_width','1px','#rect_width #downButton button',1],['opacity','100','ArrowUp',100],['opacity','0','ArrowDown',0],['opacity','101','Enter',100],['opacity','87','Enter',87],['rect_width','-4','Enter',1],['rect_width','0','Enter',1]].entries()){
 const tag='bounds-'+i
 if(!(await w.selection(p)).includes('brick'))await shape('brick');const start=await snap(tag+'-before')
 await edit(field,val,finish);const v=await snap(tag,true),actual=get(v,field);check([field,val,finish].join(' '),near(actual,want),actual,want)
 if(field==='rect_width'&&actual<=0){await save(tag);await native(tag)}
 if(v.undo>start.undo){const r=await undo(tag+'-undo');check('undo '+tag,near(get(r,field),get(start,field)),get(r,field),get(start,field))}
 }
}
cases.drawing=async({start,same,check,width})=>{
 const t=await start(),{open,a,shape,snap,key,point,drag,undo,redo,save,native,edit,p}=t
 await open();await a('se-text#sidepanel_handle');await a('#layer_new');await t.s();await a('se-text#sidepanel_handle');await t.s();const layer=await snap('layer',true);check('layer',layer.layers.includes('Coral '+width),layer.layers)
 const [x,y]=await point('#canvasBackground',0,0)
 await a('#tools_rect');await drag(x+60,y+128,x+115,y+166);const s1=await snap('draw-rect',true),rect=Object.values(s1.ob).find(o=>o.tag==='rect'&&!layer.ob[o.a.id]);check('new rectangle',!!rect,rect)
 await a('#tool_line');await drag(x+67,y+52,x+173,y+87);const s2=await snap('draw-line',true),line=Object.values(s2.ob).find(o=>o.tag==='line');check('new line',!!line,line)
 if(rect&&line){
 await a('#tool_select');await shape(rect.a.id);await edit('angle','27.5','Enter');const angle=await snap('rotate',true);check('rotate',angle.ob[rect.a.id].a.transform?.includes('27.5'),angle.ob[rect.a.id].a)
 const b=await undo('undo-rotate');check('rotation undo',!b.ob[rect.a.id].a.transform,b.ob[rect.a.id].a)
 const f=await redo('redo-rotate');same('rotation redo',f.ob[rect.a.id].a.transform,angle.ob[rect.a.id].a.transform)
 await shape(rect.a.id);await shape(line.a.id,true);await t.sel('pair',[rect.a.id,line.a.id]);await a('#tool_group_elements');const g=await snap('group',true);check('group',!!g.ob[rect.a.id].parent&&g.ob[rect.a.id].parent===g.ob[line.a.id].parent,g.sel)
 await a('#tool_ungroup');const ug=await snap('ungroup');check('ungroup',g.ob[rect.a.id].parent!==ug.ob[rect.a.id].parent,ug.sel)
 await undo('ungroup-undo');await redo('ungroup-redo')
 }
 const {f}=await save('drawing');const v=await native('drawing');same('layer export',v.layers,layer.layers);check('valid rotation',!/(?:NaN|undefined|Infinity)/.test(fs.readFileSync(f,'utf8')));const r=await start();await r.open(f,rect?.a.id||'brick');same('reopen layers',(await r.snap('drawing-reopen',true)).layers,layer.layers)
}
cases.timeline=async({start,same,check,width,events})=>{
 const t=await start(),{open,a,L,snap,shape,make,hex,exp,imp,toggle,undo,redo,color,key,save,native}=t;await open();await shape('brick')
 const states=[],snapshot=v=>[v.ob.brick.a.x,v.ob.brick.fill,v.names,v.palette,v.colors,v.file,v.undo],record=async tag=>{const v=await snap(tag,true);if(states.length)same(tag+' single',v.undo,states.at(-1).at(-1)+1);states.push(snapshot(v));return v},ed=async cb=>{await a('#palette-edit');await cb();await a('#palette-save');await t.s()},pick=async()=>{if(!(await w.selection(t.p)).includes('brick'))await shape('brick')}
 await toggle();await record('start');await make();const made=await record('new');const {f}=await exp('fresh');await ed(async()=>{});const no=await snap('no-change');same('no changes',snapshot(no),snapshot(made))
 await color(sw[0]);await record('paint');await ed(()=>L('#palette-name').fill('Echo '+width));await record('rename');await toggle(false);await shape('brick');await key('ArrowRight');await toggle();await record('move')
 await ed(()=>hex(2,sw[3]));await record('color');await ed(()=>a('[aria-label="Move color 1 down"]'));await record('reorder');await pick();await color(sw[3]);await record('second-paint');await ed(()=>a('[aria-label="Remove color 3"]'));await record('remove-color')
 await a('#palette-edit');await a('#palette-delete');await a('#palette-delete');await t.s();await record('delete-palette');await imp(f);await record('import');await imp(f);await record('same-name')
 for(let i=states.length-2;i>=0;i--){const v=await undo('back-'+i);same('undo '+i,snapshot(v),states[i])}
 for(let i=1;i<states.length;i++){const v=await redo('again-'+i);same('redo '+i,snapshot(v),states[i])}
 const {orig}=await save('history');same('filename',orig,'Harbor.svg');const v=await native('history');same('history XML',[v.ob.brick.a.x,v.ob.brick.fill],states.at(-1).slice(0,2));const e=await w.openEditorPage(t.p.context());try{await e.act('#palette-toggle');const z=await e.page.evaluate(inspect,false);events.push({n:'same-context',...z});same('palette persistence',z.names,states.at(-1)[2])}finally{await e.page.close()}
}

cases.drafts=async({start,same,check,events})=>{
 const t=await start();await t.open();await t.shape('brick')
 for(const [i,[val,finish,want]] of [['1','ArrowDown',1],['1px','#rect_width #downButton button',1],['19.625px','#rect_width #upButton button',20.625],['19.625px','ArrowUp',20.625],['2.327pc','#rect_width #upButton button',38.232],['2.327pc','ArrowUp',38.232]].entries()){
 if(!(await w.selection(t.p)).includes('brick'))await t.shape('brick')
 const bef=await t.snap('before-'+i)
 await t.edit('rect_width',val,finish);const raw=await t.L('#rect_width input').inputValue();const one=await t.snap('spin-'+i,true);events.push({i,raw,finish,val,actual:one.ob.brick.a.width})
 await t.key('Enter');const done=await t.snap('committed-'+i);events.push({i,actualAfter:done.ob.brick.a.width,field:await t.L('#rect_width input').inputValue()});check('spinner committed '+i,near(done.ob.brick.a.width,want,.001),done.ob.brick.a.width,want)
 if(done.undo>bef.undo){const b=await t.undo('undo-'+i);same('undo '+i,b.ob.brick.a.width,bef.ob.brick.a.width)}
 }
}
cases.invalid=async({start,same,check,events})=>{
 for(const [i,val] of ['0','-4','0.5px','-0.3cm'].entries()){
 const t=await start();await t.open();await t.shape('brick');const tag='width-'+i,bef=await t.snap('before-'+i)
 await t.edit('rect_width',val,'Enter');const v=await t.snap(tag,true);const {f}=await t.save(tag);const x=await t.native(tag);const r=await start();await r.open(f,'sloop');const z=await r.snap(tag+'-reopened',true);events.push({input:val,value:[v,x,z].map(obj=>obj.ob.brick?.a.width),box:[v,x,z].map(obj=>obj.ob.brick?.box[2]),before:bef.ob.brick.a.width});check(tag+' valid width',+v.ob.brick.a.width>=1,v.ob.brick.a.width,'>=1');if(v.undo>bef.undo)same(tag+' undo',(await t.undo(tag+'-undo')).ob.brick.a.width,bef.ob.brick.a.width);await t.p.context().close();await r.p.context().close()
 }
}
for(const mod of ['Control','Meta'])cases['input-'+mod]=async({start,same,check})=>{
 const t=await start();await t.open('Loft.svg','wind')
 const focus=async()=>{if(!await t.L('#text').evaluate(n=>n===document.activeElement)){await t.a('#tool_text');await t.a('#wind');await t.key('End')}}
 await focus();await ime(t,'ㄆㄧㄥ');await commit(t,'平');await ime(t,'ㄢ');await commit(t,'安')
 for(const [i,[key,txt]] of [['z','MILO平'],['y','MILO平安'],['z','MILO平'],['Shift+z','MILO平安']].entries()){
 await focus();const old=await t.snap('before-'+i);same('input focus '+i,old.focus,'text');const after=await t.change(mod+'+'+key,'pressed-'+i,true);same('input '+key,after.ob.wind?.txt,txt)
 }
}

cases.visible=async({start,same,check})=>{
 const t=await start();await t.open('Storm.svg','brick');await t.shape('r2');const orig=await t.snap('distinct',true)
 const expected=(n,s,fill,stroke)=>{same(n+' fill',paint(s,'fill'),fill);same(n+' stroke',paint(s,'stroke'),stroke);same(n+' layout',layout(s,'rime'),layout(orig,'rime'))}
 await t.make();await t.color(sw[0]);await t.color(sw[1],true);const uniform=await t.snap('uniform',true)
 const fill=Array(3).fill(rgb(sw[0])),stroke=Array(3).fill(rgb(sw[1]))
 expected('uniform',uniform,fill,stroke);const back=await t.undo('stroke-undo',true);expected('stroke undo',back,fill,paint(orig,'stroke'));const old=await t.undo('fill-undo',true);expected('undo original',old,paint(orig,'fill'),paint(orig,'stroke'))
 await t.save('old');const xmlOld=await t.native('old');expected('old XML',xmlOld,paint(orig,'fill'),paint(orig,'stroke'))
 await t.redo('first-step');expected('restored',await t.redo('redo-both'),fill,stroke)
 const {f}=await t.save('bright');expected('bright XML',await t.native('bright'),fill,stroke)
 const u=await start();await u.open(f,'rime');const opened=await u.snap('reopen',true);expected('reopen',opened,fill,stroke)
 await u.a('#tool_text');await u.a('#r2');await u.key('End');await u.k.type('Z9');const typed=await u.snap('typed',true);same('continue typing',typed.ob.rime.txt,'BOAT99Z9');same('text fill after typing',typed.ob.rime.fill,rgb(sw[0]));same('text stroke after typing',typed.ob.rime.stroke,rgb(sw[1]));await u.key('Escape');await u.save('typed');const q=await u.native('typed');same('typed XML',q.ob.rime.txt,'BOAT99Z9')
}
cases.unitmatrix=async({start,same,check,events})=>{
 const t=await start();await t.open();let j=0
 for(const how of ['type','paste','clipboard'])for(const [val,expected] of [['25.37px',25.37],['12.7mm',48],['0.635cm',24],['0.40625in',39],['24.75pt',33],['1.875pc',30],['18%',39.96]]){
 const id='trial-'+j,finish=['Enter','Tab','#sloop'][j++%3];await t.shape('brick');const before=await t.snap(id+'-before');const draft=await t.edit('rect_width',val,finish,how);same(id+' draft',draft,val);const v=await t.snap(id);same(id+' step',v.undo,before.undo+1);check(id+' width',near(v.ob.brick.box[2],expected,.01),v.ob.brick.box[2],expected);const b=await t.undo(id+'-undo');check(id+' undo',near(b.ob.brick.box[2],before.ob.brick.box[2],.01),b.ob.brick.box[2]);const r=await t.redo(id+'-redo');check(id+' redo',near(r.ob.brick.box[2],expected,.01),r.ob.brick.box[2]);if(val.endsWith('%')){await t.save(id);const x=await t.native(id);check(id+' native width',near(x.ob.brick.box[2],expected,.01),x.ob.brick.box[2])}
 }
}

cases.compare=async({start,same,check,events})=>{
 for(const [i,[val,finish,how,what]] of [['-4','Enter','type'],['-4','Enter','paste'],['-0.3cm','Enter','type'],['0.5px','ArrowDown','type'],['0.5px','#rect_width #downButton button','type'],['0.5','ArrowDown','type'],['1.5px','ArrowDown','type'],['181','Enter','type','angle'],['-181','Tab','type','angle'],['108','Enter','type','opacity'],['-7','Tab','type','opacity']].entries()){
 const t=await start();await t.open();await t.shape('brick');const field=what||'rect_width',tag='cmp-'+i,bef=await t.snap(tag+'-before');const draft=await t.edit(field,val,finish.startsWith('#')?null:finish,how);if(finish.startsWith('#')){const disabled=await t.L(finish).isDisabled();events.push({control:finish,disabled});if(!disabled)await t.a(finish);else await t.key('Enter')}const v=await t.snap(tag,true);const row={val,finish,how,field,draft,raw:await t.L('#'+field+' input').inputValue(),attr:v.ob.brick?.a,history:v.undo,opacity:v.ob.brick?.visible[2]}
 if(!what&&[0,1,2,3,4].includes(i)){const {f}=await t.save(tag);const x=await t.native(tag);const r=await start();await r.open(f,'sloop');const z=await r.snap(tag+'-reopened',true);row.serial=[v,x,z].map(a=>a.ob.brick?.a.width);await r.p.context().close()}
 events.push({row});check('constraint '+i,what==='opacity'?Number(row.opacity)>=0&&Number(row.opacity)<=1:what==='angle'?!row.attr?.transform||!row.attr.transform.includes('181'):Number(row.attr?.width)>=0,row);await t.p.context().close()
 }
}
;(async()=>{const browser=await w.launch();try{await Promise.all(w.screens.filter(s=>ws.includes(s[0])).map(async sz=>{for(const [name,fn] of Object.entries(cases))if(!which.length||which.includes(name))await scenario(browser,sz,name,fn)}))}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1})
