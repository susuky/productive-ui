import {test,sizes} from './test-lib.mjs'
import {strict as assert} from 'node:assert'
import {readFile,writeFile} from 'node:fs/promises'
const tag=process.argv[2]||'walk'
const sample=JSON.parse(await readFile('site/sample.json','utf8'))
const file=name=>'output/'+tag+'-'+name
const shot=(p,name)=>p.screenshot({path:file(name+'.png')})
const saveFile=async(p,kind,name)=>{
 const pending=p.waitForEvent('download')
 if(kind==='export'||p.viewportSize().width<700) await act(p,'summary')
 await act(p,'#'+kind)
 const d=await pending
 await d.saveAs(file(name))
 return readFile(file(name),'utf8')
}
const act=(p,s)=>p.locator(s)[p.viewportSize().width<700?'tap':'click']()
const field=(p,key)=>p.locator('[name="'+key+'"]')
async function set(p,key,value){
 await field(p,key).fill(String(value))
 await field(p,key).press('Enter')
}
const read=async p=>p.evaluate(()=>({
 project:JSON.parse(JSON.stringify(project)),page:sheet.id,sticker:item.id,
 xy:[item.x,item.y],angle:item.rotation,
 selected:document.querySelector('#list [aria-pressed=true]').title,
 controls:[...document.querySelectorAll('#edit input')].map(f=>[f.name,f.value]),
 status:document.querySelector('#status').innerText,
 warning:document.querySelector('#warning').innerText
}))
async function load(p,path,expected){
 const picker=p.waitForEvent('filechooser')
 await act(p,'summary');await act(p,'#import')
 await (await picker).setFiles(path)
 await p.waitForFunction(expected=>document.querySelector('#toast').textContent.includes(expected),expected)
}
async function reload(p){await p.reload();await p.waitForSelector('#paper [data-id]')}
async function svgFacts(p,source) {
 return p.evaluate(source=>{
  const root=new DOMParser().parseFromString(source,'image/svg+xml').documentElement
  return [root.localName,root.getAttribute('width'),root.getAttribute('height'),root.getAttribute('viewBox'),[...root.children].map(g=>[g.getAttribute('transform'),g.querySelector('rect')?.getAttribute('fill'),[...g.querySelectorAll('text')].map(t=>t.textContent)]),root.querySelectorAll('pattern,clipPath,defs,[data-id],[stroke-dasharray]').length]
 },source)
}
const expectedFacts=stickers=>['svg','210mm','297mm','0 0 210 297',stickers.map(s=>['translate('+s.x+' '+s.y+') rotate('+s.rotation+' '+s.width/2+' '+s.height/2+')',s.color,[s.text,s.date].filter(Boolean)]),0]
await test('site',async open=>{
 for(const size of sizes){
  const p=await open(size)
  const width=size[0],mobile=width<700
  const initial=await read(p)
  assert.deepEqual(initial.project,sample)
  const viewport=await p.evaluate(()=>[innerWidth,innerHeight,devicePixelRatio,navigator.language,navigator.maxTouchPoints>0,scrollY,document.body.scrollWidth])
  assert.deepEqual(viewport,[...size,1,'en-US',mobile,0,width])
  const boxes=await p.evaluate(()=>['#paper','[name=x]','[name=y]','[name=width]','[name=height]','[name=rotation]','#right','#warning'].map(s=>{
    const b=document.querySelector(s).getBoundingClientRect()
    return [s,b.x,b.y,b.width,b.height,b.bottom<=innerHeight+1&&b.y>=0&&b.x>=0&&b.right<=innerWidth]
  }))
  console.log('viewport',viewport,'all on screen',boxes)
  assert(boxes.every(b=>b.at(-1)))
  await act(p,'#paper [data-id=studio-21]')
  assert.equal((await read(p)).sticker,'studio-21')
  await set(p,'x',96)
  assert.match((await read(p)).warning,/2027-03-20/)
  await act(p,'#warning button')
  assert.equal((await read(p)).sticker,'studio-20')
  await act(p,'#status')
  assert.equal((await read(p)).sticker,'studio-21')
  await act(p,'#resolve')
  assert.equal(await field(p,'x').inputValue(),'102')
  assert.equal((await read(p)).status,'Ready to print')
  await act(p,'#undo');assert.equal(await field(p,'x').inputValue(),'96')
  await act(p,'#redo');assert.equal(await field(p,'x').inputValue(),'102')
  await act(p,'#undo');await act(p,'#undo');assert.deepEqual((await read(p)).project,sample)
  await act(p,'#right')
  const rot=await read(p);assert.equal(rot.angle,90)
  assert.match(rot.status,/flagged/)
  await act(p,'#more');await act(p,'#more')
  assert.match((await read(p)).warning,/5 mm/)
  await act(p,'#undo')
  if(mobile)await act(p,'#choose')
  await act(p,'#list button:nth-child(9) .copy')
  assert.equal((await read(p)).sticker,'workshop')
  await set(p,'y','240.001')
  assert.match((await read(p)).warning,/safe area/)
  await act(p,'#resolve')
  assert.equal(await field(p,'y').inputValue(),'236')
  await act(p,'#undo')
  assert.equal(await field(p,'y').inputValue(),'240.001')
  await act(p,'#undo')
  assert.deepEqual((await read(p)).project,sample)
  await act(p,'#pages button:nth-child(2)')
  await act(p,'#paper [data-id=staff]')
  for(const [key,value] of Object.entries({x:120.375,y:147.89,width:66.4,height:52.875,rotation:22.5})) await set(p,key,value)
  if(mobile) await act(p,'#edit-words')
  await set(p,'text','Staff & crew <1> Café')
  await set(p,'date','2028-12-23')
  if(mobile) await act(p,'#done')
  const current=await read(p)
  assert.equal(current.sticker,'staff')
  assert.deepEqual(current.project.pages[0],sample.pages[0])
  assert.deepEqual(current.project.pages[1].stickers.slice(0,4),sample.pages[1].stickers.slice(0,4))
  assert.deepEqual(current.project.pages[1].stickers[4],{...sample.pages[1].stickers[4],x:120.375,y:147.89,width:66.4,height:52.875,rotation:22.5,text:'Staff & crew <1> Café',date:'2028-12-23'})
  await shot(p,'changed'+width)
  if(mobile) await act(p,'#save')
  else await p.keyboard.press('Control+s')
  await reload(p)
  assert.deepEqual(await read(p),current)
  const parsed=JSON.parse(await saveFile(p,'export','handoff'+width+'.json'))
  assert.deepEqual(parsed.pages,current.project.pages)
  assert.deepEqual(parsed.selection,{page:'p-spare',sticker:'staff'})
  const svg=await saveFile(p,'download','spare'+width+'.svg')
  assert.deepEqual(await svgFacts(p,svg),expectedFacts(current.project.pages[1].stickers))
  if(!mobile){
   await p.pdf({path:file('spare.pdf'),preferCSSPageSize:true,printBackground:true})
   const drawn=await p.evaluate(()=>new XMLSerializer().serializeToString(document.querySelector('#output svg')))
   assert.equal(svg,drawn)
  }
  const rec=await open(size)
  await load(rec,file('handoff'+width+'.json'),'Project imported')
  assert.deepEqual(await read(rec),current)
  await set(rec,'rotation','-13.625')
  assert.equal((await read(rec)).angle,-13.625)
  await reload(rec)
  const draft=await read(rec)
  assert.equal(draft.sticker,'staff');assert.equal(draft.angle,-13.625)
  await saveFile(rec,'export','returned'+width+'.json')
  const third=await open(size)
  await load(third,file('returned'+width+'.json'),'Project imported')
  assert.deepEqual(await read(third),draft)
  await act(third,'#left');assert.equal((await read(third)).angle,-103.625)
  await act(third,'#undo');await act(third,'#undo')
  assert.deepEqual((await read(third)).project,sample)
  await act(third,'#redo');assert.deepEqual((await read(third)).project,draft.project)
  await load(third,'site/sample.json','Project imported')
  await third.waitForFunction(()=>document.querySelector('#number').textContent==='#1')
  assert.deepEqual((await read(third)).project,sample)
  await load(third,{name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{"version":1,"pages":[null]}')},'Choose a Paperform')
  assert.deepEqual((await read(third)).project,sample)
  await load(third,file('handoff'+width+'.json'),'Project imported')
  assert.deepEqual(await read(third),current)
  await Promise.all([p,rec,third].map(q=>q.context().close()))
  console.log('PASS',width,'touch/keyboard · overlap · edge · undo/redo · exact geometry · reload · JSON twice in clean contexts · SVG · bad import and retry')
 }
 const legacy={project:structuredClone(sample),page:'p-spare',sticker:'ticket'}
 legacy.project.pages[1].stickers[2].text='Legacy & kept'
 const p=await open(sizes[0],page=>page.addInitScript(data=>{
   if(!localStorage.getItem('paperform:'+location.pathname)) localStorage.setItem('paperform:'+location.pathname,JSON.stringify(data))
 },legacy))
 const res=await read(p)
 assert.deepEqual(res.project,legacy.project);assert.equal(res.sticker,'ticket')
 await act(p,'#paper [data-id=desk]')
 await reload(p);assert.equal((await read(p)).sticker,'desk')
 await p.locator('#list button:nth-child(2)').focus();await p.keyboard.press('Enter')
 assert.equal((await read(p)).sticker,'exit')
 assert.equal(await p.evaluate(()=>document.activeElement.title),'#2 Thank you')
 await set(p,'x','95.375')
 await p.keyboard.press('Control+z')
 assert.equal(await field(p,'x').inputValue(),'108')
 await p.keyboard.press('Control+Shift+z')
 assert.equal(await field(p,'x').inputValue(),'95.375')
 await p.keyboard.press('Control+s')
 assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem('paperform:'+location.pathname)).project),(await read(p)).project)
 await p.evaluate(()=>{window.savedSet=Storage.prototype.setItem;Storage.prototype.setItem=function(){throw Error('quota')}})
 await set(p,'width',71.2);await act(p,'#save')
 assert.match(await p.innerText('#toast'),/Export JSON/)
 assert(await p.locator('#project.dirty').count())
 await p.evaluate(()=>Storage.prototype.setItem=window.savedSet)
 await act(p,'#save');await reload(p);assert.equal(await field(p,'width').inputValue(),'71.2')
 console.log('PASS legacy address, keyboard focus, save failure and retry')
})
