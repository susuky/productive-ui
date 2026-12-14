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

tests.props=async({ctx,check})=>{
 let e=await ctx(),{p,act,click,edit,shot,snap,history,save,shape,key}=e
 let t=await click('barge')
 const id='sloop43'
 let [_,dup]=await edit('elem_id','dock');let unique=await p.locator('#svgcontent #dock').count()===1&&await p.locator('#barge').count()===1
 check('reject duplicate',unique&&dup.undo===t.undo,[unique,dup.undo],[true,t.undo]);await shot('duplicate')
 if(dup.focus.includes('ALERT'))await key('Enter')
 for(let [field,v,attr,prior,from,to,submit] of [['elem_id',id,'id','barge','barge',id,'Tab'],['elem_class','sable-v7','class','harbor',id,id,'Enter'],['selected_x','14.734','x','7',id,id,'Tab'],['selected_y','12.687','y','8',id,id,'Enter'],['angle','27','transform',null,id,id,'Enter']]){
 if(!(await snap('choose '+field)).selected.includes(from))await click(from)
 let g=await shape(from);let m=await snap('prior'),[draft,edited]=await edit(field,v,'type',submit)
 let newg=await shape(to),ok=g=>attr==='transform'?g.attrs.transform?.startsWith('rotate(27'):attr==='x'||attr==='y'?near(Number(g.attrs[attr]),Number(v)):g.attrs[attr]===v
 check(field+' commit',edited.undo===m.undo+1&&ok(newg),[newg.attrs[attr],edited.undo],[v,m.undo+1])
 let u=await history(),back=await shape(from);check(field+' undo',u.undo===m.undo&&back.attrs[attr]===g.attrs[attr],[back.attrs[attr],u.undo],[g.attrs[attr],m.undo])
 let r=await history(true);check(field+' redo',r.undo===m.undo+1&&ok(await shape(to)),r.undo,m.undo+1)
 }
 const dl=await save('transformed');let saved=dl.parsed.nodes[id]
 check('export',dl.parsed.unique&&saved.class==='sable-v7'&&saved.transform?.includes('27'),[saved,dl.parsed.unique],[id,'sable-v7',27,true]);let fresh=await ctx(dl.f,id);await fresh.click(id);let g=await fresh.shape(id);await fresh.key('ArrowDown');let newg=await fresh.shape(id);check('reopen move',near(newg.y-g.y,1),newg.y-g.y,1)
}
tests.transfer=async({ctx,check})=>{
 let e=await ctx(),{click,edit,shape,key,snap,shot}=e,id='barge'
 for(let [field,v,commit] of [['elem_id','boat55','Enter'],['elem_class','jetty-far','Tab'],['selected_y','11.473','Enter'],['selected_x','8.962','Tab']]){
 await click(id);let m=await snap('before '+field),[d,a]=await edit(field,v,'type',commit);if(field==='elem_id')id=v
 let g=await click('dock');let old=await shape('dock');await key('ArrowRight');let changed=await shape('dock')
 check(field+' switch and move',near(changed.x-old.x,1)&&g.selected.includes('dock')&&a.undo===m.undo+1,[changed.x-old.x,g.focus,a.undo],[1,'canvas',m.undo+1])
 let next=String(22.47+m.undo/10);await edit('rect_height',next,'type','Tab');let size=await shape('dock');check(field+' input after focus',near(size.h,Number(next)),size.h,Number(next));await shot('dock-'+field)
 }
}
tests.spin=async({ctx,check})=>{
 let e=await ctx(),{click,edit,shape,key,snap,shot,history}=e
 let m=await click('barge')
 let [draft,cancel]=await edit('rect_width','1.272cm','type','Escape')
 let w=await shape('barge')
 check('cancel draft',near(w.w,31)&&cancel.undo===m.undo,[w.w,cancel.undo],[31,m.undo])
 await edit('rect_width','7.7mm','type',null);await key('ArrowUp');await key('Enter');let au=await snap('up'),up=await shape('barge');check('unit then up',near(up.w,7.7*96/25.4+1)&&au.undo===m.undo+1,[up.w,au.undo],[7.7*96/25.4+1,m.undo+1])
 await key('ArrowDown');await key('Enter');let ad=await snap('down'),down=await shape('barge');check('number down',near(down.w,7.7*96/25.4)&&ad.undo===m.undo+2,[down.w,ad.undo],[7.7*96/25.4,m.undo+2])
 await edit('rect_height','0.25in','type',null);await click('dock');let left=await shape('barge');check('leave with unit',near(left.h,24),left.h,24)
 await edit('rect_rx','0');await key('ArrowDown');let lo=await snap('min'),g=await shape('dock');check('min',Number(lo.value)>=0&&Number(g.attrs.rx||0)>=0,[lo.value,g.attrs.rx],0)
 await edit('rect_rx','1000');await key('ArrowUp');let hi=await shot('max');g=await shape('dock');check('max',Number(hi.value)<=1000&&Number(g.attrs.rx)<=1000,[hi.value,g.attrs.rx],1000)
}


tests.docs=async ({ctx,width,check,errors})=>{
 let e=await ctx(null),{p,k,act,shot,snap,save,history,settle}=e
 const blank=e.start
 let A={filename:'jettyB.svg',size:['238','153','0 0 238 153'],layers:['Waterfront'],id:'barge'}
 let B={filename:'sunrise.svg',size:['184','131','0 0 184 131'],layers:['Light','Ferry'],id:'island'}
 const inspect=async(tag,want,as=false)=>{let m=await shot(tag);const ok=eq(m.size,want.size)&&eq(m.layers,want.layers)&&m.filename===want.filename&&(!want.id||m.xml.includes('id="'+want.id+'"'))
 check(tag+' view',ok,[m.size,m.layers,m.filename],[want.size,want.layers,want.filename]);let dl=await save(tag,as)
 check(tag+' actual filename',dl.suggested===want.filename,dl.suggested,want.filename)
 check(tag+' download',dl.parsed.unique&&eq(dl.parsed.render,want.size.slice(0,2).map(Number))&&eq(dl.parsed.layers,want.layers)&&(!want.id||dl.parsed.nodes[want.id]),[dl.parsed.render,dl.parsed.layers,dl.parsed.unique],[want.size,want.layers,true])
 if(want.id){let x=await ctx(dl.f,want.id);await x.click(want.id);let g=await x.shape(want.id);await x.key('ArrowRight');let changed=await x.shape(want.id);check(tag+' reopen',near(changed.x,g.x+1)&&eq(x.start.layers,want.layers),[changed.x,x.start.layers],[g.x+1,want.layers]);await x.p.context().close()}
 }
 await e.open(A.filename,A.id);await inspect('A',A);await history();await inspect('back-blank',blank,true);await history(true);await inspect('again-A',A,true)
 await e.open(B.filename,B.id);await inspect('B',B,true);await history();await inspect('back-A',A);await history(true);await inspect('again-B',B)
 const before=await snap('before cancel');await act('#main_button');let choose=p.waitForEvent('filechooser');await act('#tool_open');await (await choose).setFiles([]);await settle();let after=await snap('cancelled')
 check('cancel picker',after.xml===before.xml&&after.filename===before.filename&&before.undo===after.undo&&!errors.length,[after.filename,after.undo,errors],[before.filename,before.undo,[]])
 if(!await p.locator('#tool_clear').isVisible())await act('#main_button');await act('#tool_clear');await settle();await shot('new-prompt');await k.press('Escape');await settle();let cancel=await snap('cancel-new');check('cancel new',cancel.xml===before.xml&&cancel.undo===before.undo,[cancel.filename,cancel.undo],[before.filename,before.undo])
 if(!await p.locator('#tool_clear').isVisible())await act('#main_button');await act('#tool_clear');await settle();await k.press('Enter');await settle();let newDoc=await shot('new');check('clear',newDoc.undo===0&&!newDoc.xml.includes('island')&&newDoc.filename!==B.filename,[newDoc.filename,newDoc.undo],['new file',0])
 const fresh=await save('fresh',true);check('new file actual',fresh.suggested===newDoc.filename&&!fresh.parsed.nodes.island&&eq(fresh.parsed.render,newDoc.size.slice(0,2).map(Number)),[fresh.suggested,fresh.parsed.render],[newDoc.filename,newDoc.size])
}
;(async()=>{browser=await launch();try{for(let name of (process.argv[2]||Object.keys(tests).join(',')).split(',')){let dims=screens.filter(z=>!process.argv[3]||process.argv[3].split(',').includes(String(z[0])));if(name.includes('paste'))for(const d of dims)await suite(name,d);else await Promise.all(dims.map(d=>suite(name,d)))} }finally{await browser.close();fs.writeFileSync(path.join(root,'results.json'),JSON.stringify({totals,bad},null,2));console.log('FINISH',root,bad.length);if(bad.length)process.exitCode=2}})()
