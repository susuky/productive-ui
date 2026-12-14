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

async function textfocus(e,id){await e.act('#tool_text');await e.act('#svgcontent #'+id);return e.snap('editing '+id)}
async function compose(e,letters,end){for(const text of letters){await e.x.send('Input.imeSetComposition',{text,selectionStart:text.length,selectionEnd:text.length});await e.snap('ime '+text)}if(end!==null)await e.x.send('Input.insertText',{text:end});else await e.x.send('Input.imeSetComposition',{text:'',selectionStart:0,selectionEnd:0});return e.snap('committed '+end)}
tests.ime=async ({ctx,width,mob,check})=>{
 const e=await ctx(),{p,k,key,click,act,at,shape,shot,snap,history}=e
 let m=await textfocus(e,'cabin');check('text focus',m.focus==='text',m.focus,'text')
 await key('End');await k.type('Quay07');let fast=await snap('immediate typing')
 check('fast typing',fast.value==='AzuraQuay07'&&fast.range[0]===11,[fast.value,fast.range],['AzuraQuay07',11])
 await key('Home');await key('ArrowRight');await key('ArrowRight');await k.type('o')
 let v=await snap('middle');check('caret',v.value==='AzouraQuay07'&&v.range[0]===3,[v.value,v.range],['AzouraQuay07',3])
 let cancel=await compose(e,['ㄨ','ㄨㄢ','灣'],null);check('ime cancel',cancel.value===v.value&&v.undo===cancel.undo,[cancel.value,cancel.undo],[v.value,v.undo])
 await key('End');let one=await compose(e,['ㄒ','ㄒㄧ','溪'],'溪'),two=await compose(e,['ㄍ','ㄍㄤ','港'],'港')
 let first=v.value+'溪',second=first+'港';check('ime one',one.value===first&&one.undo===v.undo+1,[one.value,one.undo],[first,v.undo+1]);check('ime two',two.value===second&&two.undo===v.undo+2,[two.value,two.undo],[second,v.undo+2])
 await shot('typed')
 for(const focus of ['text','canvas']){
 if(focus==='canvas'){await act('#tool_select');await click('dock')}
 for(const mod of ['Control','Meta'])for(const redo of ['y','Shift+z']){
 for(const [shortcut,target,depth] of [[mod+'+z',first,v.undo+1],[mod+'+'+redo,second,v.undo+2]]){
 let before=await snap('before '+shortcut)
 if(focus==='text'&&before.focus!=='text'){await textfocus(e,'cabin');await key('End');before=await snap('refocus')}
 check(focus+' '+shortcut+' start',focus==='text'?before.focus==='text':before.focus!=='text',before.focus,focus)
 await key(shortcut);await e.settle();let res=await snap('after '+shortcut),g=await shape('cabin')
 check(focus+' '+shortcut+' history',res.undo===depth&&g.text===target,[res.undo,g.text],[depth,target])
 if(res.focus==='text')check(focus+' '+shortcut+' input',res.value===target,res.value,target)
 }
 }
 }
 for(let redo of [false,true]){let res=await history(redo),g=await shape('cabin');check('toolbar '+redo,g.text===(redo?second:first)&&res.undo===v.undo+(redo?2:1),[g.text,res.undo],[redo?second:first,v.undo+(redo?2:1)])}
 await act('#tool_text');let area=await p.locator('#svgcontent').boundingBox();await at(area.x+22,area.y+135);await k.type('Waves93');let newt=await snap('new immediate');check('new text fast',newt.value==='Waves93'&&newt.range[0]===7,[newt.value,newt.range],['Waves93',7]);await compose(e,['ㄉ','ㄉㄥ','燈'],'燈');let last=await compose(e,['ㄊ','ㄊㄚ','塔'],'塔');check('new IME',last.value==='Waves93燈塔',last.value,'Waves93燈塔');await shot('new-text');await key('Control+z');let undo=await snap('undo-new');check('new undo',undo.undo===last.undo-1&&(await shape(last.selected[0])).text==='Waves93燈',(await shape(last.selected[0])).text,'Waves93燈');await key('Control+Shift+z');let red=await snap('redo-new');check('new redo',red.undo===last.undo&&(await shape(last.selected[0])).text==='Waves93燈塔',(await shape(last.selected[0])).text,'Waves93燈塔')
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
 await act('#main_button');await act('#tool_clear');await settle();await shot('new-prompt');await k.press('Escape');await settle();let cancel=await snap('cancel-new');check('cancel new',cancel.xml===before.xml&&cancel.undo===before.undo,[cancel.filename,cancel.undo],[before.filename,before.undo])
 await act('#main_button');await act('#tool_clear');await settle();await k.press('Enter');await settle();let newDoc=await shot('new');check('clear',newDoc.undo===0&&!newDoc.xml.includes('island')&&newDoc.filename!==B.filename,[newDoc.filename,newDoc.undo],['new file',0])
 const fresh=await save('fresh',true);check('new file actual',fresh.suggested===newDoc.filename&&!fresh.parsed.nodes.island&&eq(fresh.parsed.render,newDoc.size.slice(0,2).map(Number)),[fresh.suggested,fresh.parsed.render],[newDoc.filename,newDoc.size])
}
;(async()=>{browser=await launch();try{for(let name of (process.argv[2]||Object.keys(tests).join(',')).split(',')){let dims=screens.filter(z=>!process.argv[3]||process.argv[3].split(',').includes(String(z[0])));if(name.includes('paste'))for(const d of dims)await suite(name,d);else await Promise.all(dims.map(d=>suite(name,d)))} }finally{await browser.close();fs.writeFileSync(path.join(root,'results.json'),JSON.stringify({totals,bad},null,2));console.log('FINISH',root,bad.length);if(bad.length)process.exitCode=2}})()
