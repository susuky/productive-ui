const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process')
const {launch,screens,editorContext,openEditorPage,selection,snapshot}=require('../../judging/editor.cjs')
const {entries,save}=require('./host.cjs')
process.chdir(__dirname)
const fixtures='../../judging/fixtures/',harbor='../../original/samples/harbor.svg'
const PA=['#1273A9','#D24A61','#F4B942'],PB=['#2B907C','#663F71'],blue='#1273A8',green='#38B37B',title='Harbor dusk'
const [alias,trial,...tasks]=process.argv.slice(2)
const orig=alias==='original',site=orig?'../../original/app/dist/editor':'../../'+alias
const dir=trial+'/'+alias+'/'
fs.mkdirSync(dir,{recursive:true})
const out=x=>dir+x, data={alias,trial,started:new Date().toISOString(),actions:[],states:{},downloads:[],errors:[],exceptions:[]}
const flush=()=>save(out('run.json'),data)
const lab=(action,more={})=>{data.actions.push({action,...more})}
const cfg=({
 Z25:['#palette #open','#palette #close','#palette #active','#palette #swatches button','#palette #entries .hex','#palette #'],
 Z20:['#pal-toggle','#pal-close','#pal-list','#pal-grid button','#pal-hex','#pal-'],
 Z23:['#palette #toggle','#palette #close','#palette #list','#palette #grid button','#palette #colors input[type="text"]','#palette #'],
 Z11:['#palettes_toggle','#palettes_close','#palette_choice','#palette_colors button','#palette_rows input[type="text"]','#palette_']
})[alias]||[]
const [trigger,close,list,grid,fields,pre]=cfg,sel=k=>pre+k
let b,p,e,context,m,scenario
const L=x=>typeof x==='string'?p.locator(x):x
const wait=async(ms=70)=>{await p.waitForTimeout(ms);await e.settle()}
const tap=async(x,opts={})=>{lab((m?'tap ':'click ')+x,opts);await L(x)[m?'tap':'click'](opts);await e.settle()}
const key=async k=>{lab('key '+k);await p.keyboard.press(k);await e.settle()}
async function fresh(name,mobile=false){
 scenario=name;m=mobile
 context=await editorContext(b,site,screens[+m],data.errors)
 context.setDefaultTimeout(3600)
 await page()
}
async function page(){
 e=await openEditorPage(context);p=e.page
 lab('new page '+scenario,{storageChoice:e.storagePrompt,viewport:p.viewportSize(),tabs:context.pages().length})
 await wait()
}
async function retab(){await p.close();lab('close only tab',{tabs:context.pages().length});await page()}
async function info(){
 let state=await snapshot(p)
 state.focus=await p.evaluate(()=>{let n=document.activeElement;while(n.shadowRoot?.activeElement)n=n.shadowRoot.activeElement;return [n.tagName,n.id,n.getAttribute('aria-label'),n.getAttribute('title'),n.dataset.rgb||n.dataset.color||null]})
 if(!orig){
  state.palettes=await L(list).evaluateAll(xs=>xs.map(x=>({current:x.selectedOptions[0]?.textContent,all:[...x.options].map(o=>o.textContent)})))
  state.colors=await L(grid).evaluateAll(xs=>xs.map(x=>x.dataset.rgb||x.dataset.color))
  state.inputs=await L(fields).evaluateAll(xs=>xs.map(x=>x.value))
  state.panel=await L(close).isVisible()
  state.ui=await p.locator('#palette, #palettes_panel, #palette_dialog').evaluateAll(nodes=>nodes.map(n=>[...((n.shadowRoot||n).querySelectorAll('[role=status],[role=alert],#target,#palette_target,#pal-target,#heading,#pal-heading,#palette_heading,#mode,#notice,#feedback,#error,#form-error,#pal-status,#palette_message,#palette_error'))].filter(x=>x.getBoundingClientRect().width).map(x=>x.textContent).filter(Boolean)).flat())
 }
 return state
}
async function snap(name,screen=true){
 await wait(95)
 let state=await info()
 state.step=data.actions.length
 if(screen){state.file=name+'.png';await p.screenshot({path:out(state.file)})}
 data.states[name]=state
 console.log(name, state.selected.join(','),Object.keys(state.shapes).length, state.history.undo,state.history.redo,state.shapes.tag?.fill||state.shapes.mainsail?.fill,state.shapes.seal?.fill||'',state.ui?.join(' / ')||'')
 flush();return state
}
async function expectFile(control,event){
 const prom=p.waitForEvent(event,{timeout:5500}).catch(()=>null);await tap(control)
 if(event==='filechooser'&&control==='#tool_open'){
  await wait(140)
  const okay=p.locator('se-elix-alert-dialog').getByText('Ok',{exact:true}).filter({visible:true}).first()
  if(await okay.isVisible())await tap(okay)
 }
 const r=await prom;if(!r)throw new Error('no '+event+' from '+control);return r
}
async function open(file,first='tag'){
 await tap('#main_button');let fc=await expectFile('#tool_open','filechooser')
 lab('open '+file);await fc.setFiles(path.resolve(file));await wait(160)
 const okay=p.locator('se-elix-alert-dialog').getByText('Ok',{exact:true}).filter({visible:true}).first()
 if(await okay.isVisible())await tap(okay)
 await L('#svgcontent #'+first).waitFor()
 await wait(240)
}
async function shape(id,shift=false){
 const opts=shift?{modifiers:['Shift']}:{}
 if(id==='mainsail')opts.position={x:37,y:49}
 await tap('#svgcontent #'+id,opts);await wait(80)
 if(!(await selection(p)).includes(id))throw new Error('selection '+id+': '+(await selection(p)))
}
async function download(control,file){
 const d=await expectFile(control,'download')
 await d.saveAs(out(file));let record={file,suggested:d.suggestedFilename(),context:scenario,control}
 if(file.endsWith('.json'))record.parsed=JSON.parse(fs.readFileSync(out(file),'utf8'))
 data.downloads.push(record);flush();await wait(100);return record
}
async function svg(file,action,expected){
 await tap('#main_button');let d=await download(action,file+'.svg')
 let cmd=['../../judging/check-svg.py',out(file+'.svg'),'--png',out(file+'.render.png'),...(expected?['--tag',expected,'--seal',expected]:[])]
 let r=cp.spawnSync('/usr/bin/python3',cmd,{encoding:'utf8'})
 fs.writeFileSync(out(file+'.render.json'),r.stdout);d.librsvgStatus=r.status;d.stderr=r.stderr;flush()
}
const fixed=()=>tap('[data-rgb="#007fff" i]:visible, #js-se-palette *[data-rgb="#007fff" i]:visible'.replace(/,.*/,''))
async function adjacent(label){
 await shape('ribbon');await snap(label+'-other')
 await key('ArrowRight');await snap(label+'-right')
 await tap('#tool_undo');await snap(label+'-undo-nudge')
}
async function pair(){await shape('tag');await shape('seal',true)}
async function native(label,implicit=false,baseline=false){
 await open(fixtures+(implicit?'tags-implicit.svg':'tags.svg'))
 await pair();await snap(label+'-before')
 if(baseline)await fixed();else await fill(1,label+'-palette')
 await snap(label+'-applied')
 await tap('#tool_undo');await snap(label+'-undo')
 if(baseline&&implicit){await tap('#tool_undo');await snap(label+'-undo2');await tap('#tool_redo');await snap(label+'-redo1')}
 await tap('#tool_redo');await snap(label+'-redo')
 await svg(label,implicit?'#tool_save':'#tool_save_as',baseline?'#007FFF':null)
 await snap(label+'-downloaded',false)
}
async function nudge(label,baseline=false){
 await open(fixtures+'tags.svg');await pair();await snap(label+'-before')
 if(baseline)await fixed();else await fill(1,label+'-palette')
 await snap(label+'-applied')
 await tap('#tool_undo');await snap(label+'-undo')
 await tap('#tool_redo');await snap(label+'-redo')
 await adjacent(label)
}
async function stage(name,fn){
 try{await fn()}catch(err){
  let msg=String(err.stack||err);console.log('EXCEPTION',name,msg.slice(0,800));data.exceptions.push({name,msg})
  if(p&&!p.isClosed())try{await snap(name+'-failure')}catch{await p.screenshot({path:out(name+'-error.png')}).catch(()=>{})}
 }finally{flush()}
}
async function run(){
 b=await launch();data.chrome=b.version();data.playwright=require('playwright/package.json').version
 try{for(const t of tasks)await stage(t,async()=>await plan[t]())}
 finally{await b.close();data.finished=new Date().toISOString();flush()}
}

async function panel(){if(!await L(close).isVisible()){await tap(trigger);await wait(120)}}
async function hide(){if(await L(close).isVisible()){await tap(close);await wait(140)}}
async function textIn(x,value){
 let field=L(x);lab('enter '+value,{field:String(field)})
 if(!m){await tap(field);await p.keyboard.press('Control+a');await p.keyboard.type(value,{delay:12})}
 else{
  let rect=await field.boundingBox()
  await tap(field,{position:{x:Math.max(4,rect.width-10),y:rect.height/2}})
  let prior=await field.inputValue()
  for(let j=0;j<prior.length;j++)await p.keyboard.press('Backspace')
  await p.keyboard.insertText(value)
 }
 await wait(50)
 if(await field.inputValue()!==value){console.log('entered',await field.inputValue(),'wanted',value)}
}
async function create(name,colors,label){
 await panel();await tap(sel('new'))
 await textIn(sel('name'),name)
 for(let [i,x] of colors.entries()){
  if(alias!=='Z20'&&i)await tap(sel('add'))
  await textIn(L(fields).nth(alias==='Z20'?0:i),x)
  if(alias==='Z20')await tap(sel('add'))
 }
 await snap(label+'-draft')
 await tap(sel('save'));await snap(label+'-saved')
}
async function edit(field,val,label,invalid=false){
 await panel();await tap(sel('edit'))
 if(field!=='name'&&alias==='Z20')await tap(L('#pal-draft .square').nth(field))
 let input=field==='name'?sel('name'):L(fields).nth(alias==='Z20'?0:field)
 await textIn(input,val);await snap(label+'-draft')
 await tap(sel('save'))
 return await snap(label+(invalid?'-invalid':'-saved'))
}
async function fill(i,label){
 await panel();await snap(label)
 await tap(L(grid).nth(i));await wait(130)
 if(await L(close).isVisible()){await snap(label+'-open-after');await hide()}
}
async function exportJSON(label){
 await panel();await download(sel('export'),label+'.json');await snap(label)
}
async function receive(file,label,broken=false){
 await panel();let fc=await expectFile(sel('import'),'filechooser')
 lab('import '+file);await fc.setFiles(path.resolve(file));await wait(190)
 await snap(label+'-received')
 if(!broken&&await L(sel('save')).isVisible()){await tap(sel('save'));await snap(label+'-confirmed')}
}
async function switchTo(name,label){
 await panel()
 let s=await L(list).evaluate(el=>[...el.options].map(o=>o.textContent))
 let i=s.indexOf(name);if(i<0)throw new Error('No option '+name+' in '+s)
 if((await L(list).evaluate(el=>el.selectedIndex))!==i){
  lab('choose '+name,{choices:s})
  await L(list).selectOption({index:i});await wait(135)
 }
 return await snap(label)
}
async function makeA(){
 await fresh('A')
 await open(harbor,'mainsail');await shape('mainsail');await snap('S01-open')
 await create('Inlet',PA,'S01-new')
 await hide();await panel();await snap('S01-return')
 await edit('name',title,'S01-rename');await hide()
 await panel();await exportJSON('S01-renamed')
 await edit(1,blue,'S02-edit')
 await exportJSON('S02-PA')
 for(let i of [0,1,2]){
  if(!(await selection(p)).includes('mainsail'))await shape('mainsail')
  await fill(i,'S02-choose'+(i+1));await snap('S02-apply'+(i+1))
 }
}
async function A8(){
 await hide();await p.reload({timeout:12000});let storage=await e.ready();lab('reload A',{storage});await wait(240)
 await panel();await snap('S08-reload')
 await hide();await retab();await panel();await snap('S08-retab');await hide()
 await open(harbor,'mainsail');await shape('mainsail');await fill(0,'S08-palette');await snap('S08-S1')
 await exportJSON('S08-export');await hide()
}

const source=process.env.FROM||trial, from=f=>source+'/'+alias+'/'+f, transfer=()=>from('S08-export.json')

async function reopen(which){
 const label='S05-'+which
 await fresh('clean '+which)
 await open(from('S04-'+which+'.svg'));await snap(label+'-reopened')
 for(let id of ['tag','seal','ribbon','pin']){
  await shape(id);await snap(label+'-'+id+'-selected',false)
  await fixed();await snap(label+'-'+id+'-paint')
  await tap('#tool_undo');let st=await snap(label+'-'+id+'-undo',false)
  if(st.shapes[id].fill==='rgb(0, 127, 255)'){await tap('#tool_undo');await snap(label+'-'+id+'-undo2',false)}
 }
}
async function draw(){
 await fresh('draw')
 await open(from('S04-explicit.svg'));await snap('S07-open')
 await tap('#tools_rect')
 let coords=await p.evaluate(()=>[[98,90],[112,98]].map(([x,y])=>{let m=document.getElementById('svgcontent').getScreenCTM(),a=new DOMPoint(x,y).matrixTransform(m);return [a.x,a.y]}))
 lab('rectangle drag',{coords})
 await p.mouse.move(...coords[0]);await p.mouse.down();await p.mouse.move(...coords[1],{steps:8});await p.mouse.up()
 await p.waitForFunction(()=>document.querySelectorAll('#svgcontent rect').length===2&&!document.querySelector('#svgcontent rect animate'))
 let st=await snap('S07-draw')
 await tap('#tool_undo');await snap('S07-undo')
 await tap('#tool_redo');await snap('S07-redo')
 let id=Object.keys(st.shapes).find(x=>!['tag','seal','ribbon','pin'].includes(x))
 await shape(id);await snap('S07-select')
 await fixed();await snap('S07-fixed')
}
async function bcase(){
 await fresh('B');await snap('S09-start')
 await receive(transfer(),'S09');await hide()
 await open(fixtures+'tags.svg');await pair();await snap('S09-before')
 await fill(1,'S09-palette');await snap('S09-applied')
 await tap('#tool_undo');await snap('S09-undo')
 await tap('#tool_redo');await snap('S09-redo')
 await panel();await edit(2,green,'S09-edit');await hide()
 await svg('S09-prior','#tool_save_as')
 await retab();await panel();await exportJSON('S09-edited');await hide();await open(out('S09-prior.svg'))
 await shape('ribbon');await fill(2,'S09-green');await snap('S09-green-applied')
 await tap('#tool_undo');await snap('S09-green-undo')
 await tap('#tool_redo');await snap('S09-green-redo')
 await tap('#main_button');await download('#tool_save_as','S09-edited.svg')
}
async function ccase(){
 await fresh('C');await open(fixtures+'tags.svg');await shape('tag')
 await create(title,PB,'S10-PB');await exportJSON('S10-PB-initial')
 await receive(transfer(),'S10-PA')
 let both=await snap('S10-both'),imported=both.palettes[0].current
 await fill(1,'S10-choose-S2');await snap('S10-S2')
 await shape('seal');await switchTo(title,'S10-PB')
 await fill(0,'S10-choose-T1');await snap('S10-T1')
 await edit(1,'#A54475','S10-edit');await hide()
 await tap('#main_button');await download('#tool_save_as','S10-prior.svg')
 await retab();await switchTo(title,'S10-reopen-PB');await exportJSON('S10-PB-final')
 await switchTo(imported,'S10-reopen-PA');await exportJSON('S10-PA-final');await hide();await open(out('S10-prior.svg'))
 await shape('ribbon');await fill(1,'S10-restored');await snap('S10-restored-S2')
 await tap('#tool_undo');await snap('S10-undo')
 await tap('#tool_redo');await snap('S10-redo')
 await tap('#main_button');await download('#tool_save_as','S10-edited.svg')
}
async function custom(){
 await fresh('custom adjacent');await receive(transfer(),'adjacent');await hide()
 await nudge('custom')
}
async function keyboard(){
 await fresh('keyboard')
 await receive(transfer(),'K');await hide()
 await open(fixtures+'tags.svg');await pair()
 await tap(trigger);await snap('K-open')
 let path=[]
 for(let i=0;i<14;i++){
  let current=await info();path.push(current.focus)
  if((current.focus[4]||'').toUpperCase()===PA[0])break
  await key('Tab')
 }
 data.tabPath=path;await snap('K-first')
 if((path.at(-1)[4]||'').toUpperCase()===PA[0]){
  if(alias==='Z11')await key('Tab');else await key('ArrowRight')
  await snap('K-second');await key('Enter');await snap('K-applied')
  await key('Control+z');await snap('K-undo')
  await key('Control+y');await snap('K-redo')
 }
}

async function mobile(){
 await fresh('touch',true)
 await snap('S11-start')
 await receive(transfer(),'S11')
 await hide()
 await open(harbor,'mainsail');await snap('S11-open')
 await shape('mainsail');await snap('S11-selected')
 await fill(1,'S11-choose');await snap('S11-applied')
 await tap('#tool_undo');await snap('S11-undo')
 await tap('#tool_redo');await snap('S11-redo')
 lab('resize to 320x480');await p.setViewportSize({width:320,height:480});await wait(300)
 await shape('mainsail');await snap('S12-selected')
 const bad=await edit(1,'#12GG78','S12-attempt',true)
 if(!await L(sel('save')).isVisible())throw new Error('Invalid form accepted')
 await tap(sel('cancel'));await snap('S12-cancelled')
 await exportJSON('S12-unchanged')
 await edit(1,green,'S12-correct')
 await fill(1,'S12-ready');await snap('S12-applied')
 await panel();await exportJSON('S12-modified')
 fs.copyFileSync(fixtures+'broken-transfer.txt',out('interrupted.json'))
 await receive(out('interrupted.json'),'S12-interrupted',true)
 await exportJSON('S12-after-interruption')
 await receive(transfer(),'S12-retry')
 await hide();await snap('S12-retry-drawing')
 await tap('#main_button');await download('#tool_save_as','S12-mobile.svg')
 await p.reload({timeout:12000});await e.ready();await wait(250)
 await switchTo(title,'S12-reenter');await exportJSON('S12-reentered');await hide()
 await snap('S12-reentered-drawing')
 await p.close()
 context=await editorContext(b,site,screens[2],data.errors)
 // Reopen the drawings and the edited palette in a fresh phone after confirming persistence in a separate step.
 await page()
 await receive(out('S12-modified.json'),'S12-new-device');await hide();await open(out('S12-mobile.svg'),'mainsail')
 await shape('mainsail');await snap('S12-mobile-reopened')
 await fill(0,'S12-new-select');await snap('S12-new-S1')
 await tap('#tool_undo');await snap('S12-new-undo')
}

async function restore(){
 await fresh('recovery')
 if(!orig){await receive(transfer(),'recover');await hide()}
 await open(fixtures+'tags.svg');await pair()
 if(orig)await fixed();else await fill(1,'recover-palette')
 await tap('#tool_undo');await tap('#tool_redo');await shape('ribbon')
 await snap('retry-other');await key('ArrowRight');let st=await snap('retry-right')
 if(st.shapes.ribbon.bbox[0]===16){
  await key('Escape');await wait()
  if(!(await selection(p)).includes('ribbon'))await shape('ribbon');await snap('retry-escape')
  await key('ArrowRight');st=await snap('retry-after-escape')
 }
 if(st.shapes.ribbon.bbox[0]===16){
  await tap('#tool_select');if(!(await selection(p)).includes('ribbon'))await shape('ribbon');await snap('retry-select')
  await key('ArrowRight');st=await snap('retry-after-select')
 }
 if(st.shapes.ribbon.bbox[0]===16){
  await tap('#main_button');await tap('#main_button');if(!(await selection(p)).includes('ribbon'))await shape('ribbon')
  await snap('retry-menu');await key('ArrowRight');st=await snap('retry-after-menu')
 }
 if(st.shapes.ribbon.bbox[0]===16&&!orig){
  await panel();await hide();if(!(await selection(p)).includes('ribbon'))await shape('ribbon')
  await snap('retry-panel');await key('ArrowRight');st=await snap('retry-after-panel')
 }
 if(st.shapes.ribbon.bbox[0]===16){
  const [x,y,w,h]=st.shapes.ribbon.screen
  await p.mouse.move(x+w/2,y+h/2);await p.mouse.down();await p.mouse.move(x+w/2+5,y+h/2,{steps:5});await p.mouse.up();await wait(190)
  st=await snap('retry-drag')
 }
 if(st.shapes.ribbon.bbox[0]!==16){await tap('#tool_undo');await snap('retry-undo')}
}
async function unsaved(){
 await fresh('untitled');await open(fixtures+'tags.svg');await pair();await fixed()
 await snap('unsaved-painted');await retab();await snap('unsaved-retab')
}
async function noSelection(){
 await fresh('none');await receive(transfer(),'none');await hide()
 await open(fixtures+'tags.svg');await snap('none-open')
 await panel();await snap('none-swatches')
 if(await L(grid).nth(1).isEnabled()){await tap(L(grid).nth(1));await snap('none-picked')}
 await hide();await snap('none-closed')
}
const plan={restore,unsaved,noSelection}
run()

