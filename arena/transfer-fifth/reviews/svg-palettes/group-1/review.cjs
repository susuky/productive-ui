const {fs,path,base,aliases,vp}=require('./base.cjs')
const {launch,screens,editorContext,openEditorPage,selection,snapshot}=require('../../judging/editor.cjs')
const {spawnSync}=require('child_process')
const map={
 Z09:['#palette-toggle','#palette-dock','#palette-list','#palette-new','#palette-edit','#palette-name','#palette-rows input[type=text]','#palette-add','#palette-save','#palette-cancel','#palette-swatches','#palette-toggle','#palette-import','#palette-export','#palette-error,#palette-message'],
 Z17:['#open-palettes','#palette_popup','#palette_popup #palette-list','#palette_popup #new-palette','#palette_popup #edit','#palette_popup #palette-name','#palette_popup #hex','#palette_popup #add-color','#palette_popup #save','#palette_popup #cancel','#palette_popup #colors','#palette_popup #close','#palette_popup #import','#palette_popup #export','#palette_popup #notice'],
 Z34:['button#toggle[aria-controls=palette_popup]','#palette_popup','#palette_popup #choice','#palette_popup #new','#palette_popup #edit','#palette_popup #name','#palette_popup #rows input[type=text]','#palette_popup #append','#palette_popup #save','#palette_popup #cancel','#palette_popup #swatches','#palette_popup #close','#palette_popup #import','#palette_popup #export','#palette_popup #error,#palette_popup #notice'],
 Z28:['#launcher','#palette_popup','#palette_popup #selector','#palette_popup #new','#palette_popup #edit','#palette_popup #name','#palette_popup #hex','#palette_popup #add','#palette_popup #save','#palette_popup #cancel','#palette_popup #colors','#palette_popup #close','#palette_popup #import','#palette_popup #export','#palette_popup #notice']
}
const PA=['#1273A9','#D24A61','#F4B942'],blue='#1273A8',green='#38B37B',nameA='Harbor dusk', PB=['#2B907C','#663F71']
const fixture=name=>path.join(base,'judging/fixtures',name)
const harbor=path.join(base,'original/samples/harbor.svg')
const root=path.join(__dirname,process.argv[2]||('replay-'+Date.now()))
function outputJSON(file,data){fs.writeFileSync(file,JSON.stringify(data,null,2)+'\n')}
async function run(alias,browser){
 const site=path.join(base,alias),dir=path.join(root,alias)
 fs.mkdirSync(dir,{recursive:true})
 const out=f=>path.join(dir,f), rec={alias,chrome:browser.version(),playwright:require('playwright/package.json').version,started:new Date().toISOString(),screens,actions:[],captures:{},downloads:[],errors:[],issues:[]}
 const [toggle,dock,list,addNew,edit,name,hex,add,save,cancel,swatches,close,importer,exporter,messages]=map[alias]
 const rows=['Z09','Z34'].includes(alias)
 let e,p,ctx,mobile,stage='init'
 function note(op,...v){rec.actions.push([stage,op,...v]);fs.appendFileSync(out('actions.jsonl'),JSON.stringify(rec.actions.at(-1))+'\n')}
 const log=()=>outputJSON(out('observed.json'),rec)
 const locator=q=>typeof q==='string'?p.locator(q):q
 const visible=async q=>await locator(q).first().isVisible()
 async function act(q,opts={}){
  note(mobile?'tap':'click',String(q),opts)
  if(typeof q==='string')await e.act(q,opts);else if(mobile)await q.tap(opts);else await q.click(opts)
  await e.settle()
 }
 async function type(q,value){
  const l=locator(q)
  await act(l)
  note('fill',String(l),value)
  await l.fill(value)
  await e.settle()
 }
 async function sel(q,label){
  note('choose',q,label)
  await locator(q).selectOption({label})
  await e.settle()
 }
 async function key(k){
  note('key',k)
  await p.keyboard.press(k);await e.settle()
 }
 async function pal(){
  const options=await locator(list).evaluateAll(es=>es.map(el=>[el.selectedIndex,...Array.from(el.options,o=>o.label)]))
  const colors=await locator(swatches+' button').evaluateAll(es=>es.map(el=>el.dataset.color||el.dataset.rgb||el.title))
  const msg=await locator(messages).evaluateAll(es=>es.filter(el=>el.offsetWidth).map(el=>el.textContent).filter(Boolean))
  const inputs=await locator(hex).evaluateAll(es=>es.filter(el=>el.offsetWidth).map(el=>[el.value,el.getAttribute('aria-invalid')]))
  return {options,colors,msg,inputs,open:await visible(dock)}
 }
 async function snap(label,screenshot=true){
  await e.settle()
  const state=await snapshot(p);state.paletteUI=await pal();state.active=await p.evaluate(()=>{let a=document.activeElement;while(a?.shadowRoot?.activeElement)a=a.shadowRoot.activeElement;return [a?.id,a?.title,a?.getAttribute('aria-label')]})
  rec.captures[label]=state
  if(screenshot)await p.screenshot({path:out(label+'.png'),animations:'disabled'})
  note('capture',label,state.selected,state.history)
  log();return state
 }
 async function section(id,fn){
  stage=id
  console.log(alias,id,new Date().toISOString())
  try{await fn()}catch(er){
   const label=id+'-failure'
   rec.issues.push({id,message:String(er.stack||er),label});console.log(alias,label,er.message?.slice(0,650))
   try{await snap(label)}catch(other){note('capture failed',other.message);try{await p.screenshot({path:out(label+'.png')})}catch{}}
   log();return false
  }
  log();return true
 }
 async function context(tag,screen=0){
  ctx=await editorContext(browser,site,screens[screen],rec.errors)
  ctx.setDefaultTimeout(5200)
  note('new context',tag,screens[screen])
  return ctx
 }
 async function page(c,tag){
  ctx=c;e=await openEditorPage(ctx);p=e.page;mobile=p.viewportSize().width<500
  note('new tab',tag,e.storagePrompt,p.viewportSize())
 }
 async function open(file,shape){
  note('Open',path.basename(file),shape)
  await act('#main_button')
  const choice=p.waitForEvent('filechooser').catch(()=>null)
  await act('#tool_open')
  await p.waitForTimeout(130)
  if(await visible('se-elix-alert-dialog[opened]')){
   await snap(stage+'-replace-prompt')
   await act(locator('se-elix-alert-dialog[opened]').getByText(/^Ok$/i))
  }
  const picker=await choice
  if(!picker)throw Error('Native file chooser not opened')
  await picker.setFiles(path.resolve(file));await locator('#svgcontent #'+shape).waitFor()
  await e.settle()
  await p.waitForTimeout(100)
 }
 async function show(){if(!await visible(dock))await act(toggle);await locator(list).waitFor({state:'visible'})}
 async function hide(){if(await visible(dock))await act(close)}
 async function create(n,colors,label){
  await show()
  await act(addNew);await type(name,n)
  for(let i=0;i<colors.length;i++){
   if(rows&&i>0)await act(add)
   await type(locator(hex).nth(rows?i:0),colors[i])
   if(!rows)await act(add)
  }
  await snap(label+'-draft');await act(save);await snap(label+'-saved')
 }
 async function startEdit(i){
  await show();await act(edit)
  if(!rows)await act(locator('#palette_popup #draft button').nth(i))
  return locator(hex).nth(rows?i:0)
 }
 async function change(i,color,label){
  const f=await startEdit(i);await type(f,color);if(!rows)await act(add)
  await snap(label+'-draft');await act(save);await snap(label+'-saved')
 }
 async function shape(id,shift=false){
  note(mobile?'tap shape':'select',id,shift)
  await e.shape(id,shift)
 }
 async function apply(i,label,keyboard=false){
  await show();await snap(label+'-ready')
  const sw=locator(swatches+' button').nth(i)
  if(keyboard){
   const before=(await snapshot(p)).shapes
   let found=false
   for(let k=0;k<14;k++){
    if(await sw.evaluate(x=>x===x.getRootNode().activeElement)){found=true;break}
    await key('Tab')
   }
   await snap(label+'-focus')
   if(found)await key('Enter')
   else {note('key route not found',String(sw));await hide();await show();await act(sw)}
  }else await act(sw)
  await hide();return await snap(label+'-fill')
 }
 async function pair(file,label){
  await open(file,'tag');await shape('tag');await shape('seal',true)
  await snap(label+'-selected');await apply(1,label)
 }
 async function hist(label){
  await act('#tool_undo');await snap(label+'-undo');await act('#tool_redo');await snap(label+'-redo')
 }
 async function downloadPalette(filename){
  await show()
  const dl=p.waitForEvent('download').catch(()=>null)
  await act(exporter)
  const download=await dl;if(!download)throw Error('No palette download')
  await download.saveAs(out(filename))
  rec.downloads.push({stage,file:filename,suggested:download.suggestedFilename(),json:JSON.parse(fs.readFileSync(out(filename),'utf8'))})
  note('palette download',filename);await hide()
 }
 async function receive(filename,label){
  await show();await snap(label+'-before')
  const choose=p.waitForEvent('filechooser').catch(()=>null)
  await act(importer);const picked=await choose
  if(!picked)throw Error('No palette file chooser')
  note('choose file',filename);await picked.setFiles(out(filename))
  await p.waitForTimeout(230);await snap(label+'-received')
 }
 async function downloadSVG(filename,action){
  note('native save',action,filename)
  const suggested=await e.save(out(filename),action)
  rec.downloads.push({stage,file:filename,suggested})
  await snap(filename+'-downloaded')
 }
 async function render(file){
  const pr=spawnSync('/usr/bin/python3',[path.join(base,'judging/check-svg.py'),out(file+'.svg'),'--png',out(file+'.png')],{encoding:'utf8'})
  fs.writeFileSync(out(file+'.json'),pr.stdout)
  note('librsvg',file,pr.status,pr.stderr)
  console.log(alias,file,'librsvg',pr.status,pr.stderr)
 }
 async function inspectShapes(label){
  for(const id of ['tag','seal','ribbon','pin']){
   await shape(id)
   const prior=await snap(label+'-'+id+'-selected',false)
   await p.waitForTimeout(800)
   await key('ArrowRight');const moved=await snap(label+'-'+id+'-edited',false)
   if(moved.history.undo===prior.history.undo){
    const [x,y,w,h]=prior.shapes[id].screen
    note('arrow did not move, using drag',id)
    await p.mouse.move(x+w/2,y+h/2);await p.mouse.down()
    await p.mouse.move(x+w/2+4,y+h/2,{steps:5});await p.mouse.up()
    const dragged=await snap(label+'-'+id+'-dragged',false)
    if(dragged.history.undo===prior.history.undo)throw Error('No visible move '+id)
   }
   await act('#tool_undo');await snap(label+'-'+id+'-undo',false)
  }
  await snap(label+'-editable')
 }
 async function draw(){
  await act('#tools_rect')
  const coords=await p.evaluate(()=>[[98,90],[112,98]].map(([x,y])=>{let s=new DOMPoint(x,y).matrixTransform(document.getElementById('svgcontent').getScreenCTM());return [s.x,s.y]}))
  note('drag',coords)
  await p.mouse.move(...coords[0]);await p.mouse.down();await p.mouse.move(...coords[1],{steps:8});await p.mouse.up()
  await p.waitForFunction(()=>document.querySelectorAll('#svgcontent rect').length===2&&!document.querySelectorAll('#svgcontent rect animate').length)
  const st=await snap('S07-draw')
  const newID=Object.keys(st.shapes).find(x=>!['tag','seal','ribbon','pin'].includes(x))
  await hist('S07-draw')
  if(!(await selection(p)).includes(newID)){await act('#tool_select');await shape(newID)}
  await snap('S07-target')
  const fixed='#js-se-palette [data-rgb="#007fff" i]'
  await act(fixed);await snap('S07-native-fill')
 }
 const A=await context('A')
 await section('S01',async()=>{
  await page(A,'A-create');await open(harbor,'mainsail');await shape('mainsail');await snap('S01-begin')
  await create('Inlet',PA,'S01-first');await hide();await snap('S01-leave');await show();await snap('S01-return')
  await act(edit);await type(name,nameA);await snap('S01-rename');await act(save);await hide();await show();await snap('S01-renamed')
 })
 await section('S02',async()=>{
  await change(1,blue,'S02-change')
  await hide();await snap('S02-before')
  for(let i=0;i<3;i++)await apply(i,'S02-'+(i+1),i===0)
 })
 const saved={}
 for(const [label,file,action] of [['explicit','tags','#tool_save_as'],['implicit','tags-implicit','#tool_save']]){
  const ok=await section((label==='explicit'?'S03-':'S04-')+label,async()=>{
   await page(A,'A-'+label)
   await pair(fixture(file+'.svg'),label)
  })
  if(ok)await section('S04-'+label+'-history',async()=>{await hist(label)})
  await section('S05-'+label+'-save',async()=>{
   await downloadSVG(label+'.svg',action)
   saved[label]=out(label+'.svg')
  })
 }
 for(const label of ['explicit','implicit']){
  await section('S05-'+label+'-open',async()=>{
   await page(await context('clean-'+label),'clean-'+label)
   await open(saved[label]||out(label+'.svg'),'tag');await snap(label+'-reopen')
   await inspectShapes(label)
  })
 }
 for(const label of ['explicit','implicit'])await section('S06-'+label,()=>render(label))
 await section('S07',async()=>{
  await page(await context('native-draw'),'native-draw')
  await open(out('explicit.svg'),'tag')
  await draw()
 })
 await section('S08',async()=>{
  await page(A,'A-reload')
  note('reload');await p.reload();await e.ready();await show();await snap('S08-reloaded')
  for(const a of A.pages())await a.close()
  note('all A tabs closed')
  await page(A,'A-reopen')
  await show();await snap('S08-reopened');await hide()
  await open(harbor,'mainsail');await shape('mainsail');await apply(0,'S08-A')
 })
 await section('S09-export',async()=>{await downloadPalette('A.json')})
 await section('S09-receive',async()=>{
  const B=await context('B')
  await page(B,'B-clean');await receive('A.json','S09-B');await hide()
  await pair(fixture('tags.svg'),'S09-B')
  await hist('S09-B')
  await change(2,green,'S09-B-third');await hide()
  await p.close();await page(B,'B-reopen');await show();await snap('S09-B-return')
  await downloadPalette('B.json')
  await open(harbor,'mainsail');await shape('mainsail');await apply(2,'S09-B-continue')
 })
 await section('S10',async()=>{
  const C=await context('C')
  await page(C,'C-clean');await create(nameA,PB,'S10-C-new');await receive('A.json','S10-C')
  await hide();await open(harbor,'mainsail');await shape('mainsail')
  await apply(1,'S10-C-A');await show();await sel(list,nameA);await apply(0,'S10-C-B')
  await change(1,'#A54475','S10-C-T2');await hide();await p.close()
  await page(C,'C-reopen');await show();await snap('S10-C-return')
  await sel(list,nameA);await downloadPalette('C-B.json')
  await show();await sel(list,nameA+' (2)');await snap('S10-C-both');await downloadPalette('C-A.json')
  await open(harbor,'mainsail');await shape('mainsail');await apply(1,'S10-C-A-recheck')
  await show();await sel(list,nameA);await apply(1,'S10-C-B-recheck')
 })
 const phone=await context('mobile',1)
 await section('S11',async()=>{
  await page(phone,'mobile');await receive('A.json','S11-import');await hide()
  await open(harbor,'mainsail');await snap('S11-open')
  await shape('mainsail');await snap('S11-selected')
  await apply(1,'S11');await hist('S11')
 })
 await section('S12-edit',async()=>{
  await p.setViewportSize({width:320,height:480});await e.settle()
  note('viewport',p.viewportSize());await snap('S12-start')
  if(!(await selection(p)).includes('mainsail'))await shape('mainsail')
  const field=await startEdit(1);await type(field,'#12GG78');await snap('S12-invalid')
  await act(rows?save:add);await snap('S12-warning')
  await act(cancel);await snap('S12-cancelled')
  await change(1,green,'S12-corrected')
  await apply(1,'S12')
  await show();await snap('S12-return');await downloadPalette('mobile.json')
 })
 await section('S12-transfer',async()=>{
  fs.copyFileSync(fixture('broken-transfer.txt'),out('broken.json'))
  await receive('broken.json','S12-broken')
  await receive('A.json','S12-good')
  await sel(list,nameA);await snap('S12-original-retained')
  await hide();await snap('S12-last')
 })
 rec.finished=new Date().toISOString();log()
 for(const c of browser.contexts())await c.close()
 console.log(alias,'done',rec.issues.map(i=>i.id),rec.errors.length)
}
;(async()=>{
 const browser=await launch()
 try{for(const alias of process.argv.slice(3).length?process.argv.slice(3):aliases)await run(alias,browser)}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
