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
 const click=async(id,shift=false)=>{let box=await p.locator('#svgcontent #'+id).boundingBox();if(!box)throw Error('missing '+id);if(shift){await k.down('Shift');if(mob){await x.send('Input.dispatchTouchEvent',{type:'touchStart',modifiers:8,touchPoints:[{x:box.x+box.width/2,y:box.y+box.height/2}]});await x.send('Input.dispatchTouchEvent',{type:'touchEnd',modifiers:8,touchPoints:[]})}else await act('#svgcontent #'+id,{modifiers:['Shift']});await k.up('Shift')}else await act('#svgcontent #'+id);await e.settle();return snap('hit '+id)}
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

const name1='Tideglass',name2='Harbor Lights',hex='#CC3752',secondHex='#2D8DA2'
async function fill(e,target,value){await e.act(target);await e.key('Control+a');await e.k.type(value)}
async function newPalette(e){await e.act('#palette-toggle');await e.act('#palette-new');await fill(e,'#palette-name',name1);await fill(e,'[aria-label="Hex color 1"]',hex);await e.act('#palette-add');await fill(e,'[aria-label="Hex color 2"]',secondHex);await e.act('#palette-save');await e.settle()}
const palState=async e=>e.p.evaluate(()=>{let q=id=>document.getElementById(id);return {name:q('palette-list').value,names:[...q('palette-list').options].map(n=>n.value),swatches:[...q('palette-swatches').querySelectorAll('button')].map(o=>o.textContent.trim()),selection:q('palette-scope').textContent}})
tests.palette=async({ctx,check,log,file})=>{
 const e=await ctx(),{p,act,shot,snap,history,key}=e
 await newPalette(e);let z=await palState(e);check('create',z.name===name1&&eq(z.swatches,[hex,secondHex]),z,[name1,hex,secondHex])
 await act('#palette-edit');await fill(e,'#palette-name',name2);await act('[aria-label="Move color 2 up"]');await act('#palette-add');await fill(e,'[aria-label="Hex color 3"]','#81A317');await act('[aria-label="Remove color 3"]');await act('#palette-save');await e.settle();z=await palState(e);check('edit',z.name===name2&&eq(z.swatches,[secondHex,hex]),z,[name2,secondHex,hex]);await shot('named')
 const transfer=p.waitForEvent('download');await act('#palette-export');const d=await transfer;await d.saveAs(file('export.json'));const data=JSON.parse(fs.readFileSync(file('export.json'),'utf8'));log('palette-file',{suggested:d.suggestedFilename(),data});check('portable',JSON.stringify(data).includes(name2)&&JSON.stringify(data).includes(secondHex),data,[name2,secondHex])
 let f=await ctx();await f.act('#palette-toggle');let start=await palState(f);check('empty new context',!start.names.includes(name2),start.names,'default');let choose=f.p.waitForEvent('filechooser');await f.act('#palette-import');await (await choose).setFiles(path.resolve(file('export.json')));await f.settle();let imported=await palState(f);check('imported',imported.name===name2&&eq(imported.swatches,[secondHex,hex]),imported,[name2,secondHex,hex]);await f.click('barge');await f.act('[aria-label="Fill with '+hex+'"]');let g=await f.shape('barge');check('imported fill',g.fill==='rgb(204, 55, 82)',g.fill,hex);await f.shot('import')
 await act('#palette-edit');await shot('delete-dialog');let del=p.getByRole('button',{name:'Delete palette'});if(p.viewportSize().width<600)await del.tap();else await del.click();await e.settle();let confirm=p.getByRole('button',{name:'Confirm delete'});if(p.viewportSize().width<600)await confirm.tap();else await confirm.click();await e.settle();let gone=await palState(e);log('after delete',gone);await shot('deleted');check('delete',!gone.names.includes(name2),gone.names,'removed');let undo=p.getByRole('button',{name:'Undo',exact:true});log('undo availability',await undo.count());if(await p.locator('#palette-dock button').filter({hasText:/undo/i}).count())await act('#palette-dock button:has-text("Undo")');else if(await p.locator('button:visible').filter({hasText:/undo/i}).count())await act('button:visible:has-text("Undo")');else await history()
 let restored=await palState(e);check('restore palette',restored.names.includes(name2),restored.names,name2)
}
function multi(shift){return async ({ctx,check,log})=>{
 const e=await ctx(),{p,act,click,shot,snap,history,shape,save}=e
 await newPalette(e)
 await click('barge');if(!shift)await act('#palette-multi')
 const before=await snap('begin');let targets=['barge']
 for(let [hit,id] of [['beam','tug'],['buoy','buoy'],['green','beacon'],['bell','tug'],['blue','beacon'],['buoy','buoy'],['dock','dock']]){
 let state=await click(hit,shift);if(targets.includes(id))targets=targets.filter(v=>v!==id);else targets.push(id);targets.sort()
 check('hit '+hit+' '+targets.length,eq(state.selected,targets),state.selected,[...targets])
 }
 let vals=async()=>await p.evaluate(()=>Object.fromEntries(['barge','dock','beam','bell','buoy','green','blue','cabin'].map(id=>[id,getComputedStyle(document.getElementById(id)).fill])))
 let orig=await vals(),expected={...orig,barge:'rgb(204, 55, 82)',dock:'rgb(204, 55, 82)'}
 await shot('selection');await act('[aria-label="Fill with '+hex+'"]');await e.settle();let after=await shot('filled'),now=await vals();check('excluded unchanged',eq(now,expected),now,expected);check('batch',after.undo===before.undo+1,after.undo,before.undo+1)
 let u=await history(),old=await vals();check('restore',eq(old,orig)&&u.undo===before.undo,old,orig)
 let r=await history(true),red=await vals();check('redo',eq(red,expected)&&r.undo===before.undo+1,red,expected)
 let dl=await save('colored');let fresh=await ctx(dl.f);for(let id of Object.keys(expected)){let g=await fresh.shape(id);check('reopen '+id,g.fill===expected[id],g.fill,expected[id])}
 await fresh.click('dock');await fresh.key('ArrowDown');let changed=await fresh.shape('dock');check('reopen move',near(changed.y,11),changed.y,11)
}}
tests.multi=multi(false);tests.shift=multi(true)
tests.rotation=async({ctx,check,errors,log})=>{
 let e=await ctx(),{p,click,edit,key,snap,shape,save,shot}=e
 await click('barge');await edit('angle','27');await shot('rotated');log('errors-rotation',errors);await key('Tab');await click('dock');await click('barge');await key('ArrowRight');await e.settle();log('errors-move',errors);let g=await shape('barge');await shot('moved')
 const dl=await save('rotate-move');check('valid radii',!['rx','ry'].some(k=>dl.parsed.nodes.barge[k]===''),dl.parsed.nodes.barge,'no empty radii')
 let f=await ctx(dl.f);await f.click('barge');await f.key('ArrowDown');let moved=await f.shape('barge');log('errors-reopened',errors);await f.shot('reopened')
}
tests.layers=async({ctx,check,log})=>{
 let e=await ctx(),{p,act,shot,key}=e
 p.on('dialog',async d=>{log('dialog',[d.type(),d.message()]);await d.accept('Masts')})
 await act('se-text#sidepanel_handle');await act('#layer_new');await e.settle();let m=await shot('new-layer')
 check('layer creation',m.layers.includes('Masts'),m.layers,'Masts')
 await act('se-text#sidepanel_handle');await e.settle()
 let dl=await e.save('layer');check('layer saved',dl.parsed.layers.includes('Masts'),dl.parsed.layers,'Masts')
}
;(async()=>{browser=await launch();try{for(let name of (process.argv[2]||Object.keys(tests).join(',')).split(',')){let dims=screens.filter(z=>!process.argv[3]||process.argv[3].split(',').includes(String(z[0])));if(name.includes('paste'))for(const d of dims)await suite(name,d);else await Promise.all(dims.map(d=>suite(name,d)))} }finally{await browser.close();fs.writeFileSync(path.join(root,'results.json'),JSON.stringify({totals,bad},null,2));console.log('FINISH',root,bad.length);if(bad.length)process.exitCode=2}})()
