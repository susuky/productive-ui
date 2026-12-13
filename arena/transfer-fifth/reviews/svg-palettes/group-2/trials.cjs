const fs=require('fs'),p=require('path'),{spawnSync}=require('child_process')
const root=p.resolve(__dirname,'../..'),judge=p.join(root,'judging'),{launch,screens,editorContext,openEditorPage,selection,snapshot}=require(p.join(judge,'editor.cjs'))
const aliases=JSON.parse(fs.readFileSync(p.join(root,'comparison.json'))).groups.find(e=>e.group===2).entries.map(e=>e.alias)
const colors=['#1273A9','#D24A61','#F4B942'],blue='#1273A8',green='#38B37B',other=['#2B907C','#663F71'],name='Harbor dusk'
const harbor=p.join(root,'original/samples/harbor.svg'),tags=n=>p.join(judge,'fixtures','tags'+(n?'-implicit':'')+'.svg')
const RUN=process.argv[2]||'replay-'+Date.now(),only=process.argv.slice(3),save=(file,obj)=>fs.writeFileSync(file,JSON.stringify(obj,null,2)+'\n')
let b
async function run(alias){
 const dir=p.join(__dirname,RUN,alias),out=f=>p.join(dir,f)
 fs.mkdirSync(dir,{recursive:true})
 const log={alias,started:new Date().toISOString(),chrome:b.version(),playwright:require('playwright/package.json').version,states:{},actions:[],downloads:[],errors:[],failures:[],recovery:[]}
 let r,page,ph,ct,lab,step,idx=0
 const flush=()=>save(out('observations.json'),log)
 const note=(...a)=>{log.actions.push([lab,step,...a]);fs.appendFileSync(out('actions.ndjson'),JSON.stringify(log.actions.at(-1))+'\n')}
 const pal=sel=>page.locator('se-palette').locator(sel),select=()=>pal('select'),sw=()=>pal(alias==='Z04'?'#colors button[data-rgb]':'#swatches button[data-rgb]'),input=()=>pal(alias==='Z04'?'#entries input.hex':'#rows input[placeholder="#RRGGBB"]'),nm=()=>pal(alias==='Z02'?'#palette-name':'#name')
 const wait=async(ms=0)=>{if(ms)await page.waitForTimeout(ms);await r.settle()}
 const read=async()=>({open:await pal('#close').isVisible(),options:await select().locator('option').allTextContents(),active:await select().evaluate(el=>el.selectedOptions[0]?.textContent),colors:await sw().evaluateAll(ns=>ns.map(n=>n.dataset.rgb)),fields:await input().evaluateAll(ns=>ns.map(n=>n.value)),name:await nm().inputValue(),visible:await pal('[role="alert"]:visible,[role="status"]:visible,#message:visible,#notice:visible,#error:visible').allTextContents()})
 const cap=async(tag)=>{
  await wait();const s=await snapshot(page)
  s.paletteView=await read();s.title=await page.locator('#title_panel').innerText();s.context=lab;s.seq=log.actions.length
  s.file=tag+'.png';log.states[tag]=s
  await page.screenshot({path:out(s.file),animations:'disabled'})
  const c=s.shapes;console.log(alias,tag,s.selected.join(','),c.tag?.fill||c.mainsail?.fill||'-',c.seal?.fill||'',s.history.undo,s.history.redo,s.paletteView.active,s.paletteView.visible.join('/'))
  flush();return s
 }
 async function init(label,mobile=false,again=false){
  lab=label;ph=mobile
  if(!again)ct=await editorContext(b,p.join(root,alias),screens[ph?1:0],log.errors)
  r=await openEditorPage(ct);page=r.page;page.setDefaultTimeout(3500)
  page.on('dialog',async d=>{note('native confirmation',d.message());await d.accept()})
  note(again?'new page':'fresh context',page.viewportSize(),r.storagePrompt)
 }
 async function hit(l,key=false){
  if(typeof l==='string')l=pal(l)
  note(ph?'tap':key?'focus + Enter':'click',l.toString())
  if(ph)await l.tap()
  else if(key){await l.focus();await page.keyboard.press('Enter')}
  else await l.click()
  await wait()
 }
 async function type(l,value){
  note(ph?'tap and fill':'click, Control+A, type',l.toString(),value)
  if(ph){await l.tap();await l.fill(value)}
  else{await l.click();await page.keyboard.press('Control+a');await page.keyboard.type(value)}
  await wait()
 }
 async function openPal(){if(!await select().isVisible())await hit(alias==='Z02'||alias==='Z36'?'.palette_expand_btn':'#launch')}
 async function closePal(){if(await pal('#close').isVisible())await hit('#close')}
 const edit=async()=>{await openPal();await hit(alias==='Z30'?'#modify':'#edit')}
 const commit=async()=>{await hit('#save');await wait(80)}
 async function create(title,vals,tag){
  await openPal();await hit('#new');await type(nm(),title)
  for(const [i,v]of vals.entries()){
   if(alias==='Z04'){await type(pal('#hex'),v);await hit('#add')}
   else{if(await input().count()<=i)await hit('#add');await type(input().nth(i),v)}
  }
  await cap(tag+'-draft');await commit();await cap(tag+'-created')
 }
 async function pick(i,kbd=false){
  await openPal()
  const choice=sw().nth(i)
  note('target',i,await choice.getAttribute('data-rgb'))
  if(kbd&&!ph){
   const n=await sw().evaluateAll(ns=>ns.findIndex(e=>e.tabIndex===0))
   if(n<0)throw Error('No tabbable swatch')
   const active=await page.evaluate(()=>{let el=document.activeElement;while(el.shadowRoot?.activeElement)el=el.shadowRoot.activeElement;return [el.localName,el.id]})
   note('keyboard begins',active);let f=-1
   for(let j=0;j<12;j++){
    await page.keyboard.press('Tab')
    f=await sw().evaluateAll(ns=>ns.findIndex(e=>e.matches(':focus')))
    if(f>=0)break
   }
   note('Tab to swatch',f)
   if(f<0){await cap(step+'-no-tab');log.failures.push([step,'no Tab focus']);await hit(choice)}
   else{
    for(let j=0;j<Math.abs(i-f);j++)await page.keyboard.press(i>f?'ArrowRight':'ArrowLeft')
    const g=await sw().evaluateAll(ns=>ns.findIndex(e=>e.matches(':focus')))
    note('Arrow to swatch',g)
    await cap(step+'-keyboard')
    if(g===i){await page.keyboard.press('Enter');note('Enter');await wait()}
    else {log.failures.push([step,'keyboard moved to '+g]);await hit(choice)}
   }
  }else await hit(choice)
  await wait(80);await closePal()
 }
 async function changePalette(n,tag){
  await openPal();note('palette selection',n)
  const sel=select();await sel.selectOption({index:n});await wait();await cap(tag)
 }
 async function openFile(file,obj){
  await closePal()
  note('Open SVG',p.basename(file))
  await r.act('#main_button')
  const chooser=page.waitForEvent('filechooser',{timeout:6500}).catch(()=>null)
  await r.act('#tool_open');await wait(420)
  const confirm=page.locator('se-elix-alert-dialog').getByText(/^OK$/i).first()
  if(await confirm.isVisible()){note('confirm replace');await hit(confirm)}
  else if((await snapshot(page)).history.undo>0&&!ph){await cap(step+'-confirm');note('confirm replace at visible Ok',689,471);await page.mouse.click(689,471);await wait()}
  const f=await chooser;if(!f)throw new Error('Open did not emit filechooser')
  await f.setFiles(file);await wait(140);await page.locator('#svgcontent #'+obj).waitFor()
  await wait()
 }
 async function shape(id,multi=false){
  note(ph?'touch shape':'click shape',id,multi?'Shift':'single')
  await r.shape(id,multi)
 }
 async function history(kind,tag){
  const button=page.locator('#tool_'+kind);await hit(button);await wait(70);return cap(tag)
 }
 async function download(file,how){
  note('download',file,how)
  const dest=out(file)
  let suggested
  if(how==='JSON'){
   await openPal()
   const [download]=await Promise.all([page.waitForEvent('download'),hit('#export')])
   await download.saveAs(dest);suggested=download.suggestedFilename()
  }else suggested=await r.save(dest,how)
  const res={context:lab,file,how,suggested,bytes:fs.statSync(dest).size}
  if(how==='JSON')res.payload=JSON.parse(fs.readFileSync(dest))
  log.downloads.push(res);flush()
 }
 function render(file,tag=blue){
  const key=file.slice(0,-4), check=spawnSync('/usr/bin/python3',[p.join(judge,'check-svg.py'),out(file),'--tag',tag,'--png',out(key+'-librsvg.png')],{encoding:'utf8'})
  fs.writeFileSync(out(key+'-librsvg.json'),check.stdout)
  note('librsvg',file,check.status,check.stderr);console.log(alias,'render',file,check.status)
 }
 async function receive(file,tag){
  await openPal()
  const [chooser]=await Promise.all([page.waitForEvent('filechooser'),hit('#import')])
  note('palette file',file);await chooser.setFiles(out(file));await wait(150)
  await cap(tag+'-upload')
  if(await pal('#save').isVisible()){
   await commit()
   if(await pal('#save').isVisible()){
    await cap(tag+'-duplicate');await type(nm(),name+' incoming');await commit()
    log.recovery.push([tag,'same name → Harbor dusk incoming'])
   }
  }
  return cap(tag+'-received')
 }
 async function reopen(tag){
  await closePal();await page.close();await init(lab,false,true);await openPal();return cap(tag)
 }
 async function dual(key){
  await shape('tag');await shape('seal',true);await cap(key+'-selected');await openPal();await cap(key+'-ready')
  await pick(1);await cap(key+'-fill')
  await history('undo',key+'-undo');await history('redo',key+'-redo')
 }
 async function draw(){
  note('native rectangle',[98,90],[112,98]);await r.act('#tools_rect')
  const coords=await page.evaluate(()=>{const m=document.getElementById('svgcontent').getScreenCTM();return [[98,90],[112,98]].map(([x,y])=>{const t=new DOMPoint(x,y).matrixTransform(m);return [t.x,t.y]})})
  await page.mouse.move(...coords[0]);await page.mouse.down();await page.mouse.move(...coords[1],{steps:8});await page.mouse.up()
  await wait(300);const s=await cap('07-draw');const id=Object.keys(s.shapes).find(i=>!['tag','seal','ribbon','pin'].includes(i))
  await history('undo','07-undo');await history('redo','07-redo');await r.act('#tool_select');await shape(id)
  await cap('07-selected')
  const fixed=pal('#js-se-palette [data-rgb="#007fff" i], #strip [data-rgb="#007fff" i]').first()
  if(await fixed.isVisible())await hit(fixed)
  else{await openPal();await hit(sw().and(page.locator('[data-rgb="#007fff" i]')))}
  await cap('07-fixed')
 }
 async function section(label,fn){
  step=label
  try{await fn()}catch(e){
   log.failures.push([step,e.stack]);console.error(alias,step,e.stack)
   try{await cap('error-'+label+'-'+ ++idx)}catch{if(page&&!page.isClosed())await page.screenshot({path:out('error-'+label+'.png')})}
   flush()
  }
 }
 let A
 await section('S01',async()=>{
  await init('A');A=ct;await cap('01-initial')
  await create('Inlet',colors,'01')
  await closePal();await openPal();await cap('01-return')
  await edit();await type(nm(),name);await commit();await cap('01-renamed');await closePal()
 })
 await section('S02',async()=>{
  await openFile(harbor,'mainsail');await shape('mainsail');await cap('02-before')
  await edit();await type(input().nth(1),blue);await cap('02-edit-S2');await commit();await cap('02-saved');await closePal()
  for(let i=0;i<3;i++){
   if(!(await selection(page)).includes('mainsail'))await shape('mainsail')
   await pick(i,i===1);await cap('02-S'+(i+1))
  }
 })
 for(const implicit of [false,true])await section(implicit?'S04i':'S03e',async()=>{
  const key=implicit?'04-implicit':'03-explicit'
  await openFile(tags(implicit),'tag');await cap(key+'-opened')
  await dual(key)
  const file=implicit?'05-save.svg':'05-save-as.svg'
  await download(file,implicit?'#tool_save':'#tool_save_as')
  render(file)
 })
 const savedPage=page,savedRun=r
 for(const implicit of [false,true])await section(implicit?'S05i':'S05e',async()=>{
  const key=implicit?'05-implicit':'05-explicit'
  await init(key)
  await openFile(out(implicit?'05-save.svg':'05-save-as.svg'),'tag');await cap(key+'-reopen')
  for(const id of ['tag','seal','ribbon','pin']){
   await shape(id);const initial=await cap(key+'-selected-'+id)
   const [x,y,w,h]=initial.shapes[id].screen,mouse=page.mouse
   note('relative pointer drag',id,[6,0]);await mouse.move(x+w/2,y+h/2);await mouse.down();await mouse.move(x+w/2+6,y+h/2,{steps:6});await mouse.up();await wait(180)
   const moved=await cap(key+'-moved-'+id)
   if(moved.history.undo>initial.history.undo)await history('undo',key+'-restored-'+id)
   else log.failures.push([key,id,'drag did not add history'])
  }
  if(!implicit)await draw()
  await ct.close()
 })
 await section('S08',async()=>{
  lab='A';ct=A;page=savedPage;r=savedRun;ph=false
  await page.reload();await r.ready();await openPal();await cap('08-reload')
  await reopen('08-new-tab');await closePal()
  await openFile(harbor,'mainsail');await shape('mainsail');await pick(0);await cap('08-S1')
  await download('A.json','JSON');await closePal()
 })
 await section('S09',async()=>{
  await init('B');await cap('09-fresh')
  await receive('A.json','09');await closePal()
  await openFile(tags(false),'tag');await dual('09')
  await edit();await type(input().nth(2),green);await commit();await cap('09-saved');await download('B-before.json','JSON')
  await closePal();await download('09-next.svg','#tool_save_as');render('09-next.svg')
  const back=await reopen('09-reopened');await download('B.json','JSON');await closePal()
  if(!back.shapes.tag)await openFile(out('09-next.svg'),'tag')
  await shape('tag');await pick(2);await cap('09-green');await history('undo','09-green-undo');await history('redo','09-green-redo')
  await download('09-revised.svg','#tool_save');render('09-revised.svg',green)
 })
 await section('S10',async()=>{
  await init('C');await create(name,other,'10')
  const incoming=await receive('A.json','10')
  const left=incoming.paletteView.options.indexOf(name),right=incoming.paletteView.options.findIndex((n,i)=>i>0&&i!==left)
  note('P-B, P-A positions',left,right)
  await changePalette(right,'10-A-first');await closePal()
  await openFile(tags(false),'tag');await shape('tag');await pick(1);await cap('10-S2')
  await changePalette(left,'10-B-first');await closePal();await shape('seal');await pick(0);await cap('10-T1')
  await edit();await type(input().nth(1),'#A54475');await commit();await cap('10-T2-edited')
  await reopen('10-reopened')
  await changePalette(left,'10-B-return');await download('C-PB.json','JSON')
  await changePalette(right,'10-A-return');await download('C-PA.json','JSON');await closePal()
 })
 await section('S11',async()=>{
  await init('phone',true);await receive('A.json','11');await closePal()
  await openFile(harbor,'mainsail');await cap('11-open');await shape('mainsail');await cap('11-selected')
  await openPal();await cap('11-ready');await pick(1);await cap('11-blue')
  await history('undo','11-undo');await history('redo','11-redo')
 })
 await section('S12',async()=>{
  await page.setViewportSize({width:320,height:480});note('resize same page',320,480);await wait(160)
  await shape('mainsail');await cap('12-selected')
  await edit();await type(input().nth(1),'#12GG78');await cap('12-invalid-input');await commit();await cap('12-invalid-attempt')
  if(!await pal('#save').isVisible())await edit()
  if((await input().nth(1).inputValue())!=='#12GG78'){await hit('#cancel');await cap('12-cancel');await edit()}
  await type(input().nth(1),green);await cap('12-corrected');await commit();await cap('12-saved');await closePal()
  await openPal();await cap('12-return');await pick(1);await cap('12-green')
  await openPal();await download('phone.json','JSON')
  fs.copyFileSync(p.join(judge,'fixtures/broken-transfer.txt'),out('broken.json'))
  await receive('broken.json','12-broken');await download('phone-unchanged.json','JSON')
  await receive('A.json','12-retry');await closePal();await openPal();await cap('12-reentered')
  await closePal();await cap('12-drawing-final')
 })
 log.finished=new Date().toISOString();flush()
 for(const ctx of b.contexts())await ctx.close()
}
;(async()=>{
 b=await launch()
 try{for(const alias of aliases)if(!only.length||only.includes(alias))await run(alias)}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
