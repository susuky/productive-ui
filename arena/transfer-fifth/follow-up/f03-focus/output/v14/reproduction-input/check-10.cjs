const {launch,screens,editor,selection,snapshot,openEditorPage}=require('../../../replay-support/editor.cjs')
const fs=require('fs'), path=require('path'),{execFileSync}=require('child_process')
process.chdir(__dirname)
const site='../../../app/dist/editor', root=fs.mkdtempSync('run-'),tests={},bad=[], totals=[]
console.log('EVIDENCE',root)
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),near=(a,b,err=.035)=>Math.abs(a-b)<err
const shapes=['barge','dock','buoy','beam','bell','green','blue','cabin','wave','skiff']
const geom=async(p,id)=>p.locator('#svgcontent #'+id).evaluate(e=>{let b=e.getBBox(),r=e.getBoundingClientRect();return {id:e.id,tag:e.localName,text:e.textContent,fill:getComputedStyle(e).fill,attrs:Object.fromEntries([...e.attributes].map(v=>[v.name,v.value])),x:b.x,y:b.y,w:b.width,h:b.height,screen:[r.x,r.y,r.width,r.height],glyphs:e.getStartPositionOfChar?Array.from({length:e.getNumberOfChars()},(_,i)=>{let q=e.getStartPositionOfChar(i).matrixTransform(e.getScreenCTM()).matrixTransform(document.querySelector('#svgcontent').getScreenCTM().inverse());return [q.x,q.y]}):null,spans:[...e.querySelectorAll('tspan')].map(t=>t.outerHTML)}})
const model=p=>p.evaluate(()=>{let a=document.activeElement,c=window.svgEditor.svgCanvas,m=c.undoMgr,svg=document.getElementById('svgcontent'),attrs=['width','height','viewBox'];let t=document.querySelector('#tools_top');return {focus:a.id||a.tagName,value:a.value,range:[a.selectionStart,a.selectionEnd],mode:c.getMode(),selected:c.getSelectedElements().filter(Boolean).map(o=>o.id).sort(),undo:m.getUndoStackSize(),redo:m.getRedoStackSize(),last:m.getNextUndoCommandText(),filename:document.getElementById('title_panel').textContent.trim(),size:attrs.map(n=>svg.getAttribute(n)),layers:[...svg.querySelectorAll(':scope > g > title')].map(t=>t.textContent),viewport:[innerWidth,innerHeight],scroll:t.scrollLeft,xml:svg.outerHTML}})
let browser
async function suite(name,[width,height]){
 const dir=path.join(root,width+'-'+name);fs.mkdirSync(dir)
 const file=n=>path.join(dir,n),errors=[],checks=[],scopes=[],mob=width<600
 function log(event,data){fs.appendFileSync(file('events.jsonl'),JSON.stringify({time:Date.now(),event,data})+'\n')}
 function check(tag,ok,actual,expected){let rec={tag,ok:!!ok,actual,expected};checks.push(rec);log('check',rec);if(!ok){bad.push({dir,...rec});console.log('MISS',dir,tag,JSON.stringify([actual,expected]).slice(0,250))}}
 async function ctx(f='jettyB.svg',id='barge'){
 const e=await editor(browser,site,[width,height],errors),p=e.page,k=p.keyboard,x=await p.context().newCDPSession(p)
 scopes.push(p.context());p.setDefaultTimeout(3500)
 const snap=async tag=>{const m=await model(p);log(tag,m);if(errors.length)log('diagnostics '+tag,errors);return m}
 const shot=async tag=>{await p.screenshot({path:file(tag+'.png')});return snap(tag)}
 const act=async (target,o={})=>{log(mob?'tap':'click',[target,o]);await e.act(target,o)}
 const key=async code=>{log('key',code);await k.press(code)}
 const at=async(x,y)=>{log('point',[x,y]);await (mob?p.touchscreen.tap(x,y):p.mouse.click(x,y))}
 const click=async(id,shift=false)=>{let box=await p.locator('#svgcontent #'+id).boundingBox();if(!box)throw Error('missing '+id);if(shift){await k.down('Shift');await p.locator('#svgcontent #'+id).click({modifiers:['Shift']});await k.up('Shift')}else await act('#svgcontent #'+id);await e.settle();return snap('hit '+id)}
 const drag=async(a,b,c,d,n=9)=>{log(mob?'swipe':'drag',[a,b,c,d]);if(mob){const touch=(type,x0,y0)=>x.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:x0,y:y0}]});await touch('touchStart',a,b);for(let i=1;i<=n;i++){await touch('touchMove',a+(c-a)*i/n,b+(d-b)*i/n);await p.evaluate(()=>new Promise(requestAnimationFrame))}await touch('touchEnd')}else{await p.mouse.move(a,b);await p.mouse.down();await p.mouse.move(c,d,{steps:n});await p.mouse.up()}await e.settle()}
 const shape=async id=>{let g=await geom(p,id);log('shape',g);return g}
 const save=async (label,as=true)=>{let f=file(label+'.svg');const suggested=await e.save(f,as?'#tool_save_as':'#tool_save');let xml=execFileSync('/usr/bin/python3',['inspect_svg.py',f],{encoding:'utf8'});let parsed=JSON.parse(xml);let r={f,suggested,parsed};log('native-download',r);return r}
 const history=async (redo=false)=>{await act(redo?'#tool_redo':'#tool_undo');await e.settle();return snap(redo?'Redo':'Undo')}
 const tabs=async (id,n=30,back=false)=>{let path=[];for(let i=0;i<n;i++){let z=await model(p);path.push(z.focus);if(z.focus===id)break;await key(back?'Shift+Tab':'Tab')}log('tab-sequence',path);return path}
 const edit=async(id,v,mode='type',commit='Enter')=>{await act('#'+id+' input');await key('Control+a');log(mode,v);if(mode==='type')await k.type(v);else if(mode==='insert')await k.insertText(v);else if(mode==='paste'){const copy=await p.context().newPage();await copy.goto('data:text/html,<textarea></textarea>');await copy.locator('textarea').click();await copy.keyboard.type(v);await copy.keyboard.press('Control+a');await copy.keyboard.press('Control+c');await copy.close();await p.bringToFront();await key('Control+v')}else throw Error(mode);let draft=await snap('draft');if(commit){await key(commit);await e.settle()}return [draft,await snap('edit '+id)]}
 if(f){log('open',f);await e.open(f,id)}
 const start=await snap('start');check('viewport',eq(start.viewport,[width,height]),start.viewport,[width,height])
 return {...e,p,k,x,act,key,at,click,drag,snap,shot,shape,save,history,tabs,edit,start}
 }
 try{await tests[name]({ctx,width,height,mob,log,check,file,errors})}catch(err){let issue=String(err.stack);bad.push({dir,issue});console.log('STOP',dir,issue.slice(0,410));log('stop',issue);for(let i=0;i<scopes.length;i++){let p=scopes[i].pages()[0];if(!p)continue;await p.screenshot({path:file('stop-'+i+'.png')}).catch(()=>{});log('at stop',await model(p).catch(()=>null))}}
 for(const c of scopes)await c.close()
 check('page / console / assets',errors.length===0,errors,[])
 const tally={dir,passed:checks.filter(v=>v.ok).length,total:checks.length,issues:bad.filter(z=>z.dir===dir)}
 totals.push(tally);fs.writeFileSync(file('summary.json'),JSON.stringify({tally,checks,errors},null,2));console.log('END',dir,tally.passed+'/'+tally.total,tally.issues.length)
}

async function glyph(e,id,i=0){return e.p.locator('#'+id).evaluate((t,i)=>{let r=t.getExtentOfChar(i),pt=new DOMPoint(r.x+r.width*.5,r.y+r.height*.45).matrixTransform(t.getScreenCTM());return [pt.x,pt.y]},i)}
const aligned=(a,b,dx=0,dy=0)=>a.glyphs.length===b.glyphs.length&&a.glyphs.every(([x,y],i)=>near(b.glyphs[i][0]-x,dx,.12)&&near(b.glyphs[i][1]-y,dy,.12))
for(const [id,idx] of [['skiff',0],['beacon',2],['wave',1]])tests[id]=async({ctx,check,log})=>{
 const e=await ctx(),{p,key,act,at,shape,history,shot,snap,edit,save,drag}=e
 const select=async()=>{let [x,y]=await glyph(e,id,idx);await at(x,y);await e.settle();let m=await snap('select');check('select '+id,m.selected.includes(id),m.selected,id);return m}
 await act('#tool_select');let original=await shape(id);await select();await shot('anchor')
 for(const kind of ['ArrowRight','drag','selected_x','selected_y']){
 let originalPos=await shape(id),before=await snap('before '+kind);let dx=0,dy=0
 if(kind==='ArrowRight'){await key(kind);dx=1}
 else if(kind==='drag'){const [x,y]=await glyph(e,id,idx);await drag(x,y,x+12,y+15);dx=12;dy=15}
 else {let v=kind==='selected_x'?'17':'96';let coord=kind.endsWith('x')?0:1;let current=await p.locator('#'+kind+' input').inputValue();let n=parseFloat(current);v=String(n+(coord?5:6));if(coord)dy=5;else dx=6;log('field baseline',{kind,current,v});await edit(kind,v)}
 let changed=await shape(id),m=await shot('after-'+kind)
 check(kind+' shift',aligned(originalPos,changed,dx,dy)&&before.undo+1===m.undo,[changed.glyphs,m.undo],[originalPos.glyphs,[dx,dy],before.undo+1])
 let u=await history(),back=await shape(id);check(kind+' undo',aligned(originalPos,back)&&u.undo===before.undo,[back.glyphs,u.undo],[originalPos.glyphs,before.undo])
 let r=await history(true),redo=await shape(id);check(kind+' redo',aligned(changed,redo)&&r.undo===before.undo+1,[redo.glyphs,r.undo],[changed.glyphs,before.undo+1])
 if(kind!=='selected_y')await select()
 }
 const moved=await shape(id),dl=await save('moved');let f=await ctx(dl.f);let first=await f.shape(id)
 check('moved reopen',aligned(first,moved)&&dl.parsed.unique,[first.glyphs,dl.parsed.unique],[moved.glyphs,true])
 const [x,y]=await glyph(f,id,idx);await f.act('#tool_text');await f.at(x,y);let editing=await f.snap('editing')
 check('editing focus',editing.focus==='text',editing.focus,'text')
 for(const key of ['End','ArrowLeft','Home','ArrowRight','ArrowRight','End'])await f.key(key)
 let nav=await f.shot('navigation'),g=await f.shape(id)
 check('navigation preserves layout',aligned(first,g)&&first.text===g.text&&nav.undo===f.start.undo,[g.glyphs,g.text,nav.undo],[first.glyphs,first.text,f.start.undo])
 await f.k.type('7');let edited=await f.snap('changed'),text=await f.shape(id);check('edit text',text.text===first.text+'7'&&edited.undo===nav.undo+1,[text.text,edited.undo],[first.text+'7',nav.undo+1])
 await f.key('Control+z');let old=await f.shape(id);check('restore layout',aligned(first,old)&&old.text===first.text,[old.glyphs,old.text],[first.glyphs,first.text])
 await f.key('Control+Shift+z');let repeated=await f.shape(id);check('redo edit',repeated.text===text.text&&aligned(repeated,text),[repeated.text,repeated.glyphs],[text.text,text.glyphs])
 await f.act('#tool_select');await f.shot('continued')
}
tests.draw=async({ctx,check,log})=>{
 const e=await ctx(),{click,p,key,act,drag,shot,snap,history,save}=e
 await act('#tools_rect');let m=await snap('rect tool');await shot('rect-tool')
 let a=await p.locator('#svgcontent').boundingBox()
 await drag(a.x+85,a.y+110,a.x+119,a.y+140);let rect=await shot('rectangle')
 let ids=async q=>p.locator('#svgcontent '+q).evaluateAll(ns=>ns.map(n=>n.id))
 let rectangles=await ids('rect');check('draw rect',rectangles.length===4&&rect.undo===2,[rectangles,rect.undo],[4,2])
 await act('#tool_line');await drag(a.x+157,a.y+51,a.x+208,a.y+83);let line=await shot('line')
 let lines=await ids('line');check('draw line',lines.length===1&&line.undo===3,[lines,line.undo],[1,3]);let u=await history();check('undo line',(await ids('line')).length===0,(await ids('line')),[]);await history(true)
 await act('#tool_select');await click('barge');await act('#palette-toggle');await act('#palette-multi');await click('dock');await shot('pair')
 let groups=await p.evaluate(()=>[...document.querySelectorAll('[id*=group]')].map(q=>[q.id,q.getBoundingClientRect().width]));log('groups',groups)
 await key('Control+g');await e.settle();let group=await shot('group');let grouped=await p.locator('#barge').evaluate(t=>t.parentNode===document.getElementById('dock').parentNode&&!t.parentNode.classList.contains('layer'));check('group',grouped,grouped,true)
 let dl=await save('shapes');let f=await ctx(dl.f);let counts=await f.p.locator('#svgcontent rect, #svgcontent line').count();check('reopen shapes',counts===5,counts,5)
}
;(async()=>{browser=await launch();try{for(let name of (process.argv[2]||Object.keys(tests).join(',')).split(',')){let dims=screens.filter(z=>!process.argv[3]||process.argv[3].split(',').includes(String(z[0])));if(name.includes('paste'))for(const d of dims)await suite(name,d);else await Promise.all(dims.map(d=>suite(name,d)))} }finally{await browser.close();fs.writeFileSync(path.join(root,'results.json'),JSON.stringify({totals,bad},null,2));console.log('FINISH',root,bad.length);if(bad.length)process.exitCode=2}})()
