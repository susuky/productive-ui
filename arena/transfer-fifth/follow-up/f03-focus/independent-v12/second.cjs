'use strict'
const {launch,editor,screens,selection}=require('../replay-support/editor.cjs')
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url')
const {isDeepStrictEqual:eq}=require('node:util')
const {execFileSync}=require('node:child_process')
const out=path.resolve(process.argv[2]||path.join(__dirname,'runs-'+Date.now()))
fs.mkdirSync(out)
const site=path.resolve(process.argv[3]||path.join(__dirname,'..','reviewed-v12','site'))
const file=key=>path.join(out,key)
const src=key=>path.join(__dirname,key)
const write=(n,data)=>fs.writeFileSync(file(n),typeof data==='string'?data:JSON.stringify(data,null,2),{flag:'wx'})
const A=src('jewel.svg'),B=src('port.svg')
const sizes=process.env.SIZES?screens.filter(x=>process.env.SIZES.split(',').includes(String(x[0]))):screens
const cases=process.env.CASES?.split(',')
const results=[],fatal=[],paletteFiles={}
let browser,renderCtx
async function verifyXML(fn){
 const xml=JSON.parse(execFileSync('python3',['-c',[
 'import sys,json,xml.etree.ElementTree as E',
 's=E.parse(sys.argv[1]).getroot()',
 'ids=[e.get("id") for e in s.iter() if "id" in e.attrib]',
 'print(json.dumps(dict(root=s.tag,width=s.get("width"),height=s.get("height"),unique=len(ids)==len(set(ids)),ids=ids,layers=[e.text for e in s.iter() if e.tag.endswith("}title")])) )'
 ].join('\n'),fn],{encoding:'utf8'}))
 const page=await renderCtx.newPage()
 try{
 await page.goto(pathToFileURL(fn).href)
 const nodes=await page.evaluate(()=>Object.fromEntries([...document.querySelectorAll('svg [id]')].map(e=>[e.id,{tag:e.localName,...Object.fromEntries([...e.attributes].map(a=>[a.name,a.value])),text:e.textContent,paint:getComputedStyle(e).fill,rect:e.getBBox?[e.getBBox().x,e.getBBox().y,e.getBBox().width,e.getBBox().height]:null}])))
 await page.screenshot({path:fn+'.png',clip:{x:0,y:0,width:Math.min(960,parseInt(xml.width)||800),height:Math.min(720,parseInt(xml.height)||600)}})
 return {...xml,nodes}
 }finally{await page.close()}
}
async function flow(size,name,work){
 if(cases&&!cases.includes(name))return
 const [w,h]=size,phone=w<600,stem=w+'-'+name
 const r={w,h,name,checks:[],errors:[],files:[],events:[]}
 results.push(r)
 let p,act,settle,open,save,cdp,step,shotId=0
 const shot=async label=>{const n=stem+'-'+(++shotId)+'-'+label+'.png';await p.screenshot({path:file(n)});r.files.push(n)}
 const check=(label,actual,expected=true)=>{const ok=eq(actual,expected);r.checks.push({label,ok,actual,expected});if(!ok)console.log('FAIL',stem,label,JSON.stringify({actual,expected}).slice(0,320))}
 const log=(label,data)=>r.events.push({label,data})
 const fresh=async()=>{
 if(p)await p.context().close()
 ;({page:p,act,settle,open,save}=await editor(browser,site,size,r.errors))
 p.setDefaultTimeout(3000)
 cdp=await p.context().newCDPSession(p)
 check('CSS viewport',await p.evaluate(()=>[innerWidth,innerHeight]),[w,h])
 }
 const click=async(sel,opts)=>{step=sel;await act(sel,opts);await settle()}
 const key=async k=>{step=k;await p.keyboard.press(k)}
 const value=sel=>p.locator(sel).inputValue()
 const svg=id=>'#svgcontent #'+id
 const info=()=>p.evaluate(()=>{
 const c=window.svgEditor.svgCanvas,um=c.undoMgr,root=document.getElementById('svgcontent'),t=document.getElementById('text')
 return {size:[root.getAttribute('width'),root.getAttribute('height')],name:document.getElementById('title_panel')?.innerText,layer:c.getCurrentDrawing().getCurrentLayerName(),layers:[...root.querySelectorAll('g.layer>title')].map(x=>x.textContent),selected:c.getSelectedElements().filter(Boolean).map(e=>e.id).sort(),focus:document.activeElement.id,mode:c.getMode(),caret:[t.selectionStart,t.selectionEnd],entry:t.value,undo:um.getUndoStackSize(),redo:um.getRedoStackSize(),next:um.getNextUndoCommandText(),top:document.querySelector('#tools_top').scrollLeft}
 })
 const el=id=>p.locator(svg(id)).evaluate(e=>{
 const b=e.getBBox(),spans=[...e.querySelectorAll('tspan')]
 const point=i=>{const q=e.getStartPositionOfChar(i);return [+q.x.toFixed(2),+q.y.toFixed(2)]}
 return {...Object.fromEntries([...e.attributes].map(a=>[a.name,a.value])),rect:[b.x,b.y,b.width,b.height],text:e.textContent,paint:getComputedStyle(e).fill,spans:spans.map(t=>[t.getAttribute('x'),t.getAttribute('y'),t.getAttribute('dy'),t.textContent]),glyphs:e.localName==='text'?Array.from({length:e.getNumberOfChars()},(_,i)=>point(i)):[]}
 })
 const select=async(id,shift=false)=>{await click(svg(id),shift?{modifiers:['Shift']}:{});return (await info()).selected}
 const field=async(sel,v,exit='Enter')=>{
 await click(sel);await key('Control+a');await p.keyboard.type(v)
 if(exit.startsWith('#'))await click(exit);else if(exit)await key(exit)
 await settle()
 }
 const attr=(id,v,exit)=>field('#'+id+' input',v,exit)
 const hist=async action=>{if(action.startsWith('#'))await click(action);else{await key(action);await settle()}}
 const pos=async(x,y)=>{return p.locator('#svgcontent').evaluate((e,[x,y])=>{const t=new DOMPoint(x,y).matrixTransform(e.getScreenCTM());return [t.x,t.y]},[x,y])}
 const tap=async(x,y,shift=false)=>{
 const xy=await pos(x,y)
 if(shift)await p.keyboard.down('Shift')
 if(phone)await p.touchscreen.tap(...xy);else await p.mouse.click(...xy)
 if(shift)await p.keyboard.up('Shift')
 await settle()
 }
 const drag=async(a,b,screen=false)=>{
 const [x,y]=screen?a:await pos(...a),[X,Y]=screen?b:await pos(...b)
 if(phone){
 const touch=async(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]})
 await touch('touchStart',x,y)
 for(let j=1;j<=8;j++)await touch('touchMove',x+(X-x)*j/8,y+(Y-y)*j/8)
 await touch('touchEnd')
 }else{await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(X,Y,{steps:8});await p.mouse.up()}
 await settle()
 }
 const download=async(label,menu='#tool_save_as')=>{
 step=label
 const n=stem+'-'+label+'.svg',fn=file(n)
 const suggested=await save(fn,menu)
 const data=await verifyXML(fn)
 r.files.push(n,n+'.png');write(n+'.json',{suggested,...data});r.files.push(n+'.json')
 check('Parsed unique SVG '+label,[data.root,data.unique],['{http://www.w3.org/2000/svg}svg',true])
 log(label,{suggested,size:[data.width,data.height],layers:data.layers})
 return {...data,fn,suggested}
 }
 const choose=async(sel,fileName)=>{
 const chooser=p.waitForEvent('filechooser')
 await act(sel);const fc=await chooser;await fc.setFiles(fileName);await settle()
 }
 const compose=async s=>cdp.send('Input.imeSetComposition',{text:s,selectionStart:s.length,selectionEnd:s.length})
 const commit=async s=>cdp.send('Input.insertText',{text:s})
 const edit=async id=>{await click('#tool_text');await click(svg(id));const s=await info();check('Text mode '+id,[s.mode,s.focus],['textedit','text'])}
 const start=async(fn=A,first='lark')=>{step='open '+fn;await open(fn,first)}
 try{
 await fresh()
 await work({check,log,shot,fresh,start,click,key,tap,drag,field,attr,hist,select,svg,info,el,download,choose,compose,commit,edit,value,phone,w,h,pg:()=>p,wait:()=>settle(),device:()=>cdp})
 }catch(e){r.exception={step,error:e.stack};console.log('ERROR',stem,step,String(e).slice(0,370));if(p)try{log('at exception',await info());await shot('exception')}catch{}}
 finally{if(p)await p.context().close();r.ok=!r.exception&&r.errors.length===0&&r.checks.every(x=>x.ok);write(stem+'.json',r);console.log(stem,r.ok?'PASS':'FAIL',r.checks.length,JSON.stringify(r.errors).slice(0,250))}
}

async function palettes(size){
 await flow(size,'palette',async({start,click,key,field,hist,select,svg,info,el,download,pg,shot,check,log,w,wait})=>{
 await start();await click('#palette-toggle');await click('#palette-new')
 await field('#palette-name','Mica '+w,'Tab')
 for(const [i,color] of ['#06A18C','#A12D5A','#70ABEF','#897231'].entries()){
 if(i)await click('#palette-add')
 await field('input[aria-label="Hex color '+(i+1)+'"]',color,'Tab')
 }
 await click('[aria-label="Move color 4 up"]');await click('[aria-label="Remove color 2"]');await shot('creation');await click('#palette-save')
 const name='Harbor '+w
 await click('#palette-edit');await field('#palette-name',name,'Tab');await click('#palette-save')
 const colors=await pg().locator('#palette-swatches button').allTextContents()
 check('Reorder, remove, rename',[await pg().locator('#palette-list').inputValue(),colors],[name,['#06A18C','#897231','#70ABEF']])
 const choose=pg().waitForEvent('download');await click('#palette-export');const d=await choose
 const n=w+'-Harbor.json';await d.saveAs(file(n));paletteFiles[w]=file(n)
 const data=JSON.parse(fs.readFileSync(file(n)));log('Palette download',{name:d.suggestedFilename(),data})
 check('JSON contains palette',JSON.stringify(data).includes(name)&&colors.every(c=>JSON.stringify(data).toUpperCase().includes(c)))
 await click('#palette-multi')
 const chooseSel=async (id,expected)=>check('Tap '+id,await select(id),expected.sort())
 await chooseSel('silk',['duo'])
 await chooseSel('lines tspan:first-child',['duo','lines'])
 await chooseSel('heel',['duo','lines','heel'])
 await chooseSel('lark',['duo','lines','heel','lark'])
 await chooseSel('pin',['lines','heel','lark'])
 await chooseSel('lines tspan:last-child',['heel','lark'])
 await chooseSel('heel',['lark'])
 await chooseSel('east tspan:first-child',['lark','east'])
 await shot('exclude')
 const before=(await info()).undo
 const paints=async()=>Promise.all(['silk','pin','heel','lines','lark','east'].map(async id=>(await el(id)).paint))
 const orig=await paints()
 await click('[data-color="#06A18C"]')
 const changed=await paints()
 check('Excluded recipients unchanged',changed,[...orig.slice(0,4),'rgb(6, 161, 140)','rgb(6, 161, 140)'])
 check('Fill transaction',(await info()).undo-before,1)
 await click('#tool_undo');check('Undo fill',await paints(),orig)
 await click('#tool_redo');check('Redo fill',await paints(),changed)
 await shot('colored')
 await click('#palette-edit');await click('#palette-delete');await click('#palette-delete')
 check('Delete palette',await pg().locator('#palette-list option').allTextContents(),['Standard'])
 await click('#palette-toggle')
 const saved=await download('colored')
 check('Export paints',['silk','pin','heel','lines','lark','east'].map(i=>saved.nodes[i]?.paint),changed)
 })
}
async function shiftFlow(size){
 await flow(size,'shift',async({start,click,select,key,el,info,download,pg,check,shot,log,w,tap})=>{
 await start();await click('#palette-toggle')
 const test=async (id,expected,x,y)=>{const target=({23:'silk',114:'lines tspan:first-child',100:'heel',57:'pin',106:'lines tspan:last-child',121:'heel'})[x];await pg().locator(svg(target)).click({modifiers:['Shift']});check('Shift '+id,(await info()).selected,expected.sort())}
 await select('lark')
 await test('group by rect',['lark','duo'],23,19)
 await test('text by tspan',['lark','duo','lines'],114,61)
 await test('path',['duo','lark','lines','heel'],100,24)
 await test('remove group by child',['lark','lines','heel'],57,24)
 await test('remove text',['lark','heel'],106,84)
 await test('remove path',['lark'],121,24)
 await shot('filtered')
 await click('[data-color="#007FFF"]')
 const colors=await Promise.all(['silk','pin','lines','heel','lark'].map(async id=>(await el(id)).paint))
 check('Actual Shift recipients',colors,['rgb(18, 117, 147)','rgb(36, 117, 147)','rgb(22, 102, 102)','rgb(215, 145, 64)','rgb(0, 127, 255)'])
 })
}
async function transfer(size){
 await flow(size,'transfer',async({start,click,choose,select,el,download,fresh,pg,check,shot,w})=>{
 const from=({1440:320,390:1440,320:390})[w]
 await start();await click('#palette-toggle');check('New environment',await pg().locator('#palette-list option').allTextContents(),['Standard'])
 await choose('#palette-import',paletteFiles[from]||file(from+'-Harbor.json'))
 await pg().locator('[data-color="#897231"]').waitFor()
 check('Palette and order from '+from,[await pg().locator('#palette-list').inputValue(),await pg().locator('#palette-swatches button').allTextContents()],['Harbor '+from,['#06A18C','#897231','#70ABEF']])
 await click('#palette-multi');await select('silk');await select('heel');await select('lines tspan:first-child')
 await click('[data-color="#897231"]');await shot('import')
 const observe=async()=>Promise.all(['silk','pin','heel','lines','lark'].map(async id=>(await el(id)).paint))
 const target=Array(4).fill('rgb(137, 114, 49)').concat('rgb(214, 48, 83)')
 check('Group leaves, path, text fill',await observe(),target)
 await click('#palette-toggle')
 const x=await download('migrated');await fresh();await start(x.fn)
 check('Native reopened document',await observe(),target)
 await select('heel');await click('#palette-toggle');await click('[data-color="#AAFFAA"]')
 check('Continued editing',(await el('heel')).paint,'rgb(170, 255, 170)')
 })
}

async function attributes(size){
 await flow(size,'identifier',async({start,attr,select,el,check,log,key,hist,info,pg,shot,download,fresh,wait})=>{
 await start();await select('lark')
 const base=(await info()).undo
 await attr('elem_id','heel','Enter')
 check('Duplicate ID refused',await pg().locator('#svgcontent #lark, #svgcontent #heel').evaluateAll(es=>es.map(e=>e.id).sort()),['heel','lark'])
 check('Duplicate not recorded',(await info()).undo,base)
 await attr('elem_id','kite-47','Tab')
 check('Named once',[(await info()).undo,await pg().locator('#svgcontent #kite-47').count()],[base+1,1])
 await hist('#tool_undo')
 check('ID restored',await pg().locator('#svgcontent #lark').count(),1)
 await hist('#tool_redo')
 check('ID redone',await pg().locator('#svgcontent #kite-47').count(),1)
 await select('heel');const x=(await el('heel')).rect[0];await key('ArrowRight');await wait()
 check('Arrow after ID, Undo/Redo, then path',(await el('heel')).rect[0],x+1)
 await select('kite-47');const b=(await info()).undo
 await attr('elem_class','fin east2','Enter')
 check('Class once',[(await info()).undo,(await el('kite-47')).class],[b+1,'fin east2'])
 await hist('#tool_undo');check('Class restored',(await el('kite-47')).class||'','')
 await hist('#tool_redo');check('Class redone',(await el('kite-47')).class,'fin east2')
 await select('silk');const y=(await el('duo')).rect[1];await key('ArrowDown');await wait()
 check('Arrow moves group',(await el('duo')).rect[1],y+1)
 await attr('elem_class','north','Tab');await select('heel');await key('ArrowDown');await wait()
 check('Re-entry and path after Tab',[(await el('duo')).class,(await el('heel')).rect[1]],['north',12])
 await shot('labels')
 const saved=await download('labels')
 check('Saved class and ID',[saved.nodes['kite-47']?.class,saved.nodes.duo?.class,saved.nodes.lark],['fin east2','north',undefined])
 await fresh();await start(saved.fn,'kite-47');await select('kite-47');await attr('elem_class','aft','Enter')
 check('Continued class edit',(await el('kite-47')).class,'aft')
 })
 await flow(size,'numbers',async({start,attr,select,click,el,key,check,log,info,hist,pg,shot,download,wait})=>{
 await start();await select('lark')
 for(const [f,prop,v,exit] of [['selected_x','x','143','Enter'],['rect_width','width','053','Tab'],['selected_y','y','029','#svgcontent #heel'],['rect_height','height','026','Enter']]){
 await select('lark')
 const old=Number((await el('lark'))[prop]),base=(await info()).undo
 await attr(f,v,exit)
 log('after '+f,await info())
 check('Commit '+f+' '+exit,[Number((await el('lark'))[prop]),(await info()).undo-base],[+v,1])
 await hist('#tool_undo');check('Single undo '+f,Number((await el('lark'))[prop]),old)
 await hist('#tool_redo');check('Single redo '+f,Number((await el('lark'))[prop]),+v)
 }
 await select('lark')
 const y=(await el('lark')).y,base=(await info()).undo
 await attr('selected_y','132','Escape')
 check('Escape restores y',[(await el('lark')).y,(await info()).undo],[y,base])
 await click('#selected_y input');await key('ArrowUp');await key('Enter');await wait()
 check('Spin arrow increases y',+(await el('lark')).y,+y+1)
 await attr('rect_width','42px','Enter')
 check('Width in px',(await el('lark')).rect[2],42)
 await attr('rect_height','0.25in','Enter')
 log('Physical units',await el('lark'))
 check('Quarter inch in CSS pixels',(await el('lark')).rect[3],24)
 await attr('angle','017','Tab')
 check('Rotation',/rotate\(17[ ,)]/.test((await el('lark')).transform||''))
 await shot('geometry')
 await select('heel');const x=(await el('heel')).rect[0];await key('ArrowLeft');await wait()
 check('Path moves after numerical tab',(await el('heel')).rect[0],x-1)
 await attr('elem_class','west','Enter')
 const saved=await download('geometry')
 check('Saved rotated rect and path class',[saved.nodes.heel?.class,/rotate\(17[ ,)]/.test(saved.nodes.lark?.transform||'')],['west',true])
 })
}
async function toolbar(size){
 await flow(size,'history',async({start,check,log,shot,select,key,attr,click,hist,drag,info,el,pg,phone,wait})=>{
 await start();await select('lark')
 if(phone){
 const before=await info()
 await drag([260,20],[115,20],true)
 const after=await info();log('Swipe toolbar',[before,after])
 check('Toolbar scroll only',[after.top>before.top,after.selected,after.undo,after.mode],[true,before.selected,before.undo,before.mode])
 await shot('scrolled')
 }
 await attr('selected_x','146','Enter')
 await hist('#tool_undo');log('toolbar undo',await info())
 check('Pointer undo',+(await el('lark')).x,161)
 await hist('#tool_redo');log('toolbar redo',await info())
 check('Pointer redo',+(await el('lark')).x,146)
 await key('ArrowRight');await wait();check('Immediate canvas arrow',+(await el('lark')).x,147)
 await select('heel')
 await hist('Control+z');log('keyboard undo',await info())
 check('Keyboard undo',+(await el('lark')).x,146)
 await hist('Control+y');log('keyboard redo',await info())
 check('Keyboard redo',+(await el('lark')).x,147)
 await select('lark');await key('ArrowLeft');await wait()
 check('Retarget after Ctrl+Y',+(await el('lark')).x,146)
 })
}

const suite=[shiftFlow,attributes,toolbar]
;(async()=>{
 browser=await launch()
 renderCtx=await browser.newContext({viewport:{width:960,height:720}})
 try{
 for(const test of suite)await Promise.all(sizes.map(size=>test(size)))
 }finally{
 await browser.close()
 const tally={time:new Date().toISOString(),version:'document-history-v12',passed:results.filter(r=>r.ok).length,total:results.length,checks:results.flatMap(r=>r.checks).length,failed:results.filter(r=>!r.ok).map(r=>[r.w,r.name,r.checks.filter(x=>!x.ok).map(x=>x.label),r.exception?.step,r.errors]),results}
 write('results.json',tally)
 console.log('RESULT',tally.passed,tally.total,tally.checks)
 if(tally.failed.length)process.exitCode=1
 }
})().catch(e=>{console.error(e);process.exitCode=2})
