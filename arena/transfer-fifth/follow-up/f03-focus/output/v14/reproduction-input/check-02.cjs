const {launch,screens,editor,selection,snapshot,openEditorPage}=require('../../../replay-support/editor.cjs')
const fs=require('fs'), path=require('path'),{execFileSync}=require('child_process')
process.chdir(__dirname)
const site='../../../app/dist/editor', root=fs.mkdtempSync('run-'),tests={},bad=[], totals=[]
console.log('EVIDENCE',root)
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),near=(a,b,err=.035)=>Math.abs(a-b)<err
const shapes=['barge','dock','buoy','beam','bell','green','blue','cabin','wave','skiff']
const geom=async(p,id)=>p.locator('#svgcontent #'+id).evaluate(e=>{let b=e.getBBox(),r=e.getBoundingClientRect();return {id:e.id,tag:e.localName,text:e.textContent,fill:getComputedStyle(e).fill,attrs:Object.fromEntries([...e.attributes].map(v=>[v.name,v.value])),x:b.x,y:b.y,w:b.width,h:b.height,screen:[r.x,r.y,r.width,r.height],glyphs:e.getStartPositionOfChar?Array.from({length:e.getNumberOfChars()},(_,i)=>{let q=e.getStartPositionOfChar(i);return [q.x,q.y]}):null,spans:[...e.querySelectorAll('tspan')].map(t=>t.outerHTML)}})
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
 const snap=async tag=>{const m=await model(p);log(tag,m);return m}
 const shot=async tag=>{await p.screenshot({path:file(tag+'.png')});return snap(tag)}
 const act=async (target,o={})=>{log(mob?'tap':'click',[target,o]);await e.act(target,o)}
 const key=async code=>{log('key',code);await k.press(code)}
 const at=async(x,y)=>{log('point',[x,y]);await (mob?p.touchscreen.tap(x,y):p.mouse.click(x,y))}
 const click=async(id,shift=false)=>{let box=await p.locator('#svgcontent #'+id).boundingBox();if(!box)throw Error('missing '+id);if(shift)await k.down('Shift');await act('#svgcontent #'+id);if(shift)await k.up('Shift');await e.settle();return snap('hit '+id)}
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

tests.hist=async({ctx,width,mob,check})=>{
 let e=await ctx(),{p,key,click,act,tabs,shape,shot,snap,drag,history}=e
 await click('barge');for(let i=0;i<3;i++)await key('ArrowRight');let n=await shot('before')
 check('move 3',n.undo===4&&near((await shape('barge')).x,10),n.undo,4)
 if(mob){
 await drag(131,20,22,20,11);await p.waitForTimeout(320);let h=await shot('swipe')
 check('swipe from Undo',h.undo===n.undo&&h.scroll>0,[h.undo,h.scroll],[n.undo,'positive'])
 await drag(120,22,width-16,22,10);await p.waitForTimeout(250)
 }
 let u=await history();check('mouse/touch undo releases focus',!u.focus.startsWith('tool_')&&u.undo===3,[u.focus,u.undo],['canvas',3]);let r=await history(true);check('pointer redo releases focus',!r.focus.startsWith('tool_')&&r.undo===4,[r.focus,r.undo],['canvas',4])
 await click('barge');await key('ArrowDown');let g=await shape('barge');check('pointer then key movement',near(g.y,9),g.y,9)
 await tabs('tool_undo');let foc=await shot('tab-undo');check('tab to Undo',foc.focus==='tool_undo',foc.focus,'tool_undo')
 for(const [keyname,depth] of [['Enter',4],['Space',3]]){await key(keyname);await e.settle();let m=await shot('undo-'+keyname);check('keyboard Undo '+keyname,m.focus==='tool_undo'&&m.undo===depth,[m.focus,m.undo],['tool_undo',depth])}
 await tabs('tool_redo');for(const [keyname,depth] of [['Space',4],['Enter',5]]){await key(keyname);await e.settle();let m=await shot('redo-'+keyname);check('keyboard Redo '+keyname,m.focus==='tool_redo'&&m.undo===depth,[m.focus,m.undo],['tool_redo',depth])}
 await key('Escape');let m=await snap('exit');await click('barge');await key('ArrowDown');g=await shape('barge');check('Escape plus movement',!m.focus.startsWith('tool_')&&near(g.y,10),[m.focus,g.y],['canvas',10])
}

function unitTest(mode){return async ({ctx,width,mob,check,log})=>{
 const e=await ctx(),{click,edit,history,shape,snap,shot,save,key,p}=e
 const cases=[['rect_width','width','w','29.48px',29.48],['selected_y','y','y','2.25mm',2.25*96/25.4],['rect_height','height','h','0.59cm',.59*96/2.54],['selected_x','x','x','0.13in',.13*96],['rect_width','width','w','20.1pt',20.1*96/72],['selected_y','y','y','0.76pc',.76*16],['rect_width','width','w','13.5%',238*.135],['rect_height','height','h','14%',153*.14],['selected_x','x','x','4.5%',238*.045],['selected_y','y','y','6.25%',153*.0625],['rect_width','width','w','33.275',33.275]]
 for(const [i,[field,attr,g,v,ex]] of cases.entries()){
 const tag=mode+'-'+i+'-'+field+'-'+v
 const m=await click('barge');let before=await shape('barge')
 check(tag+' target',eq(m.selected,['barge']),m.selected,['barge'])
 const [draft,after]=await edit(field,v,mode,i%3===1?'Tab':i%3===0?'Enter':null)
 let a=after;if(i%3===2){await click('dock');a=await snap('leave')}
 let now=await shape('barge')
 check(tag+' draft',draft.value===v&&draft.undo===m.undo,[draft.value,draft.undo],[v,m.undo])
 check(tag+' units',near(now[g],ex),now[g],ex);check(tag+' once',a.undo===m.undo+1,a.undo,m.undo+1)
 const u=await history(),old=await shape('barge');check(tag+' undo',near(old[g],before[g])&&u.undo===m.undo,[old[g],u.undo],[before[g],m.undo])
 const r=await history(true),newg=await shape('barge');check(tag+' redo',near(newg[g],ex)&&r.undo===m.undo+1,[newg[g],r.undo],[ex,m.undo+1])
 if(i===0||i===6)await shot('units-'+i)
 const dl=await save('case'+i,i%2===0),node=dl.parsed.nodes.barge
 let actual=node?.[attr];let expect=ex
 if(String(actual).endsWith('%'))actual=parseFloat(actual)*(attr==='y'||attr==='height'?1.53:2.38)
 check(tag+' file',dl.parsed.unique&&near(parseFloat(actual),expect),[actual,dl.parsed.unique],[expect,true])
 const reopened=await ctx(dl.f);let g2=await reopened.shape('barge');check(tag+' reopen',near(g2[g],ex),g2[g],ex);await reopened.click('barge');await reopened.key('ArrowDown');let moved=await reopened.shape('barge');check(tag+' continue',near(moved.y,g2.y+1),moved.y,g2.y+1);await reopened.p.context().close()
 }
}}
for(const m of ['type','insert','paste'])tests[m]=unitTest(m)

;(async()=>{browser=await launch();try{for(let name of (process.argv[2]||Object.keys(tests).join(',')).split(',')){let dims=screens.filter(z=>!process.argv[3]||process.argv[3].split(',').includes(String(z[0])));if(name.includes('paste'))for(const d of dims)await suite(name,d);else await Promise.all(dims.map(d=>suite(name,d)))} }finally{await browser.close();fs.writeFileSync(path.join(root,'results.json'),JSON.stringify({totals,bad},null,2));console.log('FINISH',root,bad.length);if(bad.length)process.exitCode=2}})()
