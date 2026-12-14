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

tests.palDelete=async({ctx,check,log})=>{
 const e=await ctx(),{click,p,act,shot,history,key,k}=e
 await act('#palette-toggle');await act('#palette-new');await act('#palette-name');await k.type('Sea Coral');await act('#palette-save');await e.settle();let names=()=>p.locator('#palette-list option').allTextContents()
 await act('#palette-edit');let del=p.getByRole('button',{name:'Delete palette'});if(p.viewportSize().width<600)await del.tap();else await del.click()
 let confirm=p.getByRole('button',{name:'Confirm delete'});if(p.viewportSize().width<600)await confirm.tap();else await confirm.click()
 const gone=await shot('removed');log('removed names',await names());const undo=await history();await shot('undo');log('undo names',await names())
 check('palette deletion undo and restored doc',(await names()).includes('Sea Coral')&&undo.filename===gone.filename,[await names(),undo.filename],[['Standard','Sea Coral'],gone.filename])
}
tests.touchshift=async({ctx,check,log,mob})=>{
 let e=await ctx(),{p,k,act,click,shot}=e;await act('#palette-toggle');await click('barge');await shot('single')
 if(mob){await k.down('Shift');await act('#beam',{modifiers:['Shift']});await k.up('Shift')}else await click('beam',true)
 let z=await shot('shift');check('Shift + group',eq(z.selected,['barge','tug']),z.selected,['barge','tug'])
}
tests.step=async({ctx,check,log})=>{
 let e=await ctx(),{p,k,act,click,shot,edit,key,shape,snap}=e
 await click('barge')
 for(const [v,arrow] of [['7.7mm','ArrowUp'],['30.1','ArrowDown'],['29.1px','ArrowUp'],['30.1px','ArrowDown'],['27','ArrowUp']]){
 let before=await snap('before');await edit('rect_width',v,'type',null);await key(arrow);let m=await shot(v+'-'+arrow);await key('Enter');let g=await shape('barge')
 let numeric=v.endsWith('mm')?parseFloat(v)*96/25.4:parseFloat(v);let want=(arrow==='ArrowDown'?-1:1)+numeric
 check(v+' '+arrow,near(g.w,want),g.w,want)
 }
}

tests.paletteHistory=async({ctx,check,log,file})=>{
 const e=await ctx(),{p,k,act,history,shot}=e;await e.click('barge');const initial=await e.snap('before-palette-history'), originalFill=(await e.shape('barge')).fill;
 const names=()=>p.locator('#palette-list option').allTextContents();
 const palette=async(tag,session=e)=>{
  const [d]=await Promise.all([session.p.waitForEvent('download'),session.act('#palette-export')]);
  const f=file(tag+'.json');await d.saveAs(f);const data=JSON.parse(fs.readFileSync(f,'utf8'));log('palette-native',{f,suggested:d.suggestedFilename(),data});return {f,data};
 };
 const importPalette=async(session,f)=>{
  const [chooser]=await Promise.all([session.p.waitForEvent('filechooser'),session.act('#palette-import')]);await chooser.setFiles(path.resolve(f));await session.settle();
 };
 await act('#palette-toggle');await act('#palette-new');await p.locator('#palette-name').fill('Tidal Copper');
 await p.locator('#palette-rows input[type=text]').first().fill('#224466');await act('#palette-add');
 await p.locator('#palette-rows input[type=text]').nth(1).fill('#CC8844');await act('#palette-save');await e.settle();
 const made=await palette('created');check('create serialized palette',eq(made.data,{name:'Tidal Copper',colors:['#224466','#CC8844']}),made.data,'two exact colors');
 check('create one history step',(await e.snap('created')).undo===initial.undo+1);
 await act('#palette-swatches [data-color="#224466"]');await e.settle();
 check('native fill applied',(await e.shape('barge')).fill==='rgb(34, 68, 102)');
 await act('#palette-edit');await p.locator('#palette-name').fill('Tidal Copper revised');
 await p.locator('#palette-rows input[type=text]').nth(1).fill('#CC8855');await act('#palette-rows .palette-row:nth-child(2) [data-action=up]');
 await act('#palette-save');await e.settle();
 const edited=await palette('edited');check('rename reorder and color serialized',eq(edited.data,{name:'Tidal Copper revised',colors:['#CC8855','#224466']}),edited.data,'renamed reordered edited');
 await history();const unedit=await palette('undo-edit');check('Undo edit restores previous palette',eq(unedit.data,made.data));
 check('Undo palette preserves prior fill',(await e.shape('barge')).fill==='rgb(34, 68, 102)');
 await history();check('next Undo is the figure fill',(await e.shape('barge')).fill===originalFill);
 await history();let after=await e.snap('undo-create');check('Undo creation leaves open drawing',!(await names()).includes('Tidal Copper')&&after.filename===initial.filename,[await names(),after.filename],initial.filename);
 await history(true);check('Redo creation restores palette',eq((await palette('redo-create')).data,made.data));
 await history(true);check('Redo figure fill follows correct order',(await e.shape('barge')).fill==='rgb(34, 68, 102)');
 await history(true);check('Redo edited palette follows figure',eq((await palette('redo-edit')).data,edited.data));
 await act('#palette-edit');await act('#palette-delete');await act('#palette-delete');await e.settle();check('Delete removes custom palette',!(await names()).includes(edited.data.name));
 await history();check('Undo deletion restores content and active palette',eq((await palette('undo-delete')).data,edited.data));
 check('Undo deletion preserves filename',(await e.snap('restored-delete')).filename===initial.filename);
 await history(true);check('Redo deletion removes palette',!(await names()).includes(edited.data.name));
 await history();await importPalette(e,edited.f);
 const duplicate=await palette('imported-copy');check('Import duplicate receives distinct name',duplicate.data.name==='Tidal Copper revised (2)'&&eq(duplicate.data.colors,edited.data.colors));
 await history();check('Undo import removes only new copy',!(await names()).includes(duplicate.data.name)&&(await names()).includes(edited.data.name));
 await history(true);check('Redo import restores exact copy',eq((await palette('redo-import')).data,duplicate.data));
 await shot('history-complete');
 await p.reload();await p.locator('#palette-toggle').waitFor();await act('#palette-toggle');
 check('Reload retains both palette names',(await names()).includes(edited.data.name)&&(await names()).includes(duplicate.data.name));
 check('Reload retains active contents',eq((await palette('reloaded')).data,duplicate.data));
 const receiver=await ctx();await receiver.click('barge');await receiver.act('#palette-toggle');await importPalette(receiver,edited.f);
 check('New context imports actual export',eq((await palette('received',receiver)).data,edited.data));
 await receiver.act('#palette-swatches [data-color="#CC8855"]');await receiver.settle();
 check('New context applies received color',(await receiver.shape('barge')).fill==='rgb(204, 136, 85)');
 const saved=await receiver.save('received-palette-applied');check('Native SVG carries applied color',saved.parsed.nodes.barge.fill.toUpperCase()==='#CC8855',saved.parsed.nodes.barge.fill,'#CC8855');
 await receiver.shot('receiver-applied');
};

;(async()=>{browser=await launch();try{for(let name of (process.argv[2]||Object.keys(tests).join(',')).split(',')){let dims=screens.filter(z=>!process.argv[3]||process.argv[3].split(',').includes(String(z[0])));if(name.includes('paste'))for(const d of dims)await suite(name,d);else await Promise.all(dims.map(d=>suite(name,d)))} }finally{await browser.close();fs.writeFileSync(path.join(root,'results.json'),JSON.stringify({totals,bad},null,2));console.log('FINISH',root,bad.length);if(bad.length)process.exitCode=2}})()
