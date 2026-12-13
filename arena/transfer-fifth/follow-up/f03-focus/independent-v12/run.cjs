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
 p.setDefaultTimeout(5500)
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
 const point=i=>{const q=e.getStartPositionOfChar(i).matrixTransform(e.getScreenCTM()).matrixTransform(document.querySelector('#svgcontent').getScreenCTM().inverse());return [+q.x.toFixed(2),+q.y.toFixed(2)]}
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
 const menuClosed=async()=>p.waitForFunction(()=>document.elementFromPoint(innerWidth/2,innerHeight/2)?.id!=='main_button')
 const download=async(label,menu='#tool_save_as')=>{
 step=label
 const n=stem+'-'+label+'.svg',fn=file(n)
 const suggested=await save(fn,menu);await menuClosed()
 const data=await verifyXML(fn)
 r.files.push(n,n+'.png');write(n+'.json',{suggested,...data});r.files.push(n+'.json')
 check('Parsed unique SVG '+label,[data.root,data.unique],['{http://www.w3.org/2000/svg}svg',true])
 log(label,{suggested,size:[data.width,data.height],layers:data.layers})
 return {...data,fn,suggested}
 }
 const choose=async(sel,fileName)=>{
 const [fc]=await Promise.all([p.waitForEvent('filechooser'),act(sel)]);await fc.setFiles(fileName);await settle();await menuClosed()
 }
 const compose=async s=>cdp.send('Input.imeSetComposition',{text:s,selectionStart:s.length,selectionEnd:s.length})
 const commit=async s=>cdp.send('Input.insertText',{text:s})
 const edit=async id=>{await click('#tool_text');await click(svg(id));const s=await info();check('Text mode '+id,[s.mode,s.focus],['textedit','text'])}
 const start=async(fn=A,first='lark')=>{step='open '+fn;await open(fn,first);await menuClosed()}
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
 await flow(size,'shift',async({start,click,select,key,svg,el,info,download,pg,check,shot,log,w,tap})=>{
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

async function imeTests(size){
 await flow(size,'ime',async({start,click,edit,key,compose,commit,hist,select,el,info,pg,shot,check,log,download,wait})=>{
 await start();await edit('blue')
 const text=async()=> (await el('blue')).text
 const state=async(label,expected,delta,base)=>{
 const s=await info();log(label,s);check(label,[await text(),s.undo-base],[expected,delta])
 }
 await key('End');await pg().keyboard.type('viola');await key('ArrowLeft');await key('ArrowLeft');await pg().keyboard.type('7!');await wait()
 check('Rapid keys and caret',await text(),'TEAvio7!la')
 await key('End')
 const pre=await text(),base=(await info()).undo
 await compose('ㄓ');await compose('ㄓㄨ');await compose('')
 await state('Cancel Zhuyin',pre,0,base)
 await compose('ㄏ');await compose('ㄏㄞ');await commit('海')
 await state('Commit 1',pre+'海',1,base)
 await compose('ㄧ');await compose('ㄧㄢ');await commit('鹽')
 await state('Commit 2',pre+'海鹽',2,base)
 await shot('composed')
 for(const [k,v,n] of [['Control+z','海',1],['Control+y','海鹽',2],['Control+z','海',1],['Control+Shift+z','海鹽',2],['Meta+z','海',1],['Meta+y','海鹽',2],['Meta+z','海',1],['Meta+Shift+z','海鹽',2]]){
 if((await info()).focus!=='text')await edit('blue')
 log('Before field '+k,await info());await hist(k);await state('Field '+k,pre+v,n,base)
 }
 await click('#tool_undo');await state('Toolbar undo',pre+'海',1,base)
 await click('#tool_redo');await state('Toolbar redo',pre+'海鹽',2,base)
 await select('lark')
 for(const [k,v,n] of [['Control+z','海',1],['Control+y','海鹽',2],['Control+z','海',1],['Control+Shift+z','海鹽',2],['Meta+z','海',1],['Meta+y','海鹽',2],['Meta+z','海',1],['Meta+Shift+z','海鹽',2]]){
 await hist(k);await state('Canvas '+k,pre+v,n,base)
 }
 const saved=await download('composition')
 check('Saved text',saved.nodes.blue?.text,pre+'海鹽')
 })
 await flow(size,'newtext',async({start,click,tap,compose,commit,info,el,check,key,pg,wait,download,fresh,shot})=>{
 await start();await click('#tool_text');await tap(140,165)
 await pg().keyboard.type('QUICK');await key('Home');await key('ArrowRight');await pg().keyboard.type('i')
 await key('End');await compose('ㄌ');await compose('ㄌㄨ');await commit('鹿');await wait()
 const id=(await info()).selected[0]
 check('New text with cursor and composition',(await el(id)).text,'QiUICK鹿')
 await shot('new');await key('Escape')
 const x=await download('added');check('Original and added text',[x.nodes.blue.text,x.nodes[id]?.text],['TEA','QiUICK鹿'])
 await fresh();await start(x.fn,id);await click('#tool_text');await click('#svgcontent #'+id);await key('End');await pg().keyboard.type('9');await wait()
 check('Reopened new text',(await el(id)).text,'QiUICK鹿9')
 })
}

async function typography(size){
 await flow(size,'coordinates',async({start,select,key,hist,el,attr,check,info,drag,tap,log,download,shot,wait,fresh,pg})=>{
 await start()
 const base=await el('score')
 check('Original coordinates',base.glyphs,[[20,65],[46,70],[67,64]])
 const delta=(a,dx,dy)=>a.glyphs.map(([x,y])=>[x+dx,y+dy])
 const current=async()=> (await el('score')).glyphs
 const verify=async(label,before,after)=>{
 log(label,await el('score'));check(label,await current(),after)
 await hist('#tool_undo');check('Undo '+label,await current(),before.glyphs)
 await hist('#tool_redo');check('Redo '+label,await current(),after)
 }
 await select('score');check('Selected text',(await info()).selected,['score']);await key('ArrowDown');await wait()
 await verify('Arrow translates all',base,delta(base,0,1))
 const before=await el('score');await drag([25,60],[38,70])
 const moved=await el('score'),dx=moved.glyphs[0][0]-before.glyphs[0][0],dy=moved.glyphs[0][1]-before.glyphs[0][1]
 check('Drag moved',dx>0&&dy>0)
 await verify('Drag translates all',before,delta(before,dx,dy))
 await select('score')
 await attr('selected_x','041','Tab')
 await verify('Set text x',moved,delta(moved,41-parseFloat(moved.x),0))
 const prev=await el('score')
 await select('score')
 await attr('selected_y','078','Enter')
 await verify('Set text y',prev,delta(prev,0,78-parseFloat(prev.y)))
 await shot('positioned')
 const final=await el('score'),saved=await download('positions')
 const nums=s=>s?.trim().split(/[,\s]+/).map(Number)
 check('Serialized x and y lists',[nums(saved.nodes.score.x),nums(saved.nodes.score.y)],[nums(final.x),nums(final.y)])
 await fresh();await start(saved.fn);check('Reopened glyphs',await current(),final.glyphs)
 await select('score');await key('ArrowLeft');await wait()
 check('Continued position change',await current(),delta(final,-1,0))
 })
 for(const name of ['lines','east','score']){
 await flow(size,'edit-'+name,async({start,edit,key,hist,el,click,check,log,download,shot,wait,fresh,pg,info})=>{
 await start()
 const layout=async()=>{const e=await el(name);return {text:e.text,spans:e.spans,glyphs:e.glyphs}}
 const initial=await layout()
 const saved=await download('before');await fresh();await start(saved.fn)
 check('Reopened layout',await layout(),initial)
 const before=await info()
 await edit(name==='score'?name:name+' tspan:first-child')
 for(const k of ['Home','ArrowRight','ArrowRight','End','ArrowLeft','Home','End'])await key(k)
 await wait();const nav=await info();log('After navigation',nav)
 check('Caret only',await layout(),initial);check('Navigation history',[nav.undo,nav.redo],[before.undo,before.redo])
 await pg().keyboard.type('xy');await wait()
 const changed=await layout();log('Modified',changed)
 check('Typed suffix',changed.text,initial.text+'xy')
 await shot('changed')
 let i=0
 while((await info()).undo>before.undo&&i++<4)await hist('Control+z')
 check('Exact undo',await layout(),initial)
 check('Initial history restored',(await info()).undo,before.undo)
 for(let j=0;j<i;j++)await hist('Control+Shift+z')
 check('Redo exact edit',await layout(),changed)
 const after=await download('after')
 check('Export edited text',after.nodes[name].text,initial.text+'xy')
 await fresh();await start(after.fn)
 check('Second reopening',await layout(),changed)
 })
 }
}

async function documents(size){
 await flow(size,'documents',async({start,click,choose,hist,shot,info,download,fresh,attr,select,el,check,log,key,wait,pg})=>{
 const get=async()=>{const d=await info();return {size:d.size,name:d.name,layers:d.layers,active:d.layer,object:await pg().locator('#svgcontent :is(rect,circle,ellipse,path,text)').evaluateAll(es=>es.map(e=>e.id).sort())}}
 const inspect=async(label,want)=>{const result=await get();log(label,result);check(label,result,want)}
 const blank=await get()
 const a={size:['240','180'],name:'jewel.svg',layers:['Layer 1'],active:'Layer 1',object:['blue','east','heel','lark','lines','pin','score','silk']}
 const b={size:['210','145'],name:'port.svg',layers:['Port'],active:'Port',object:['orb']}
 const saveDoc=async(label,want,key)=>{
 const x=await download(label,key)
 const shapes=Object.values(x.nodes).filter(z=>['rect','circle','ellipse','path','text'].includes(z.tag)).map(z=>z.id).sort()
 check(label+' downloaded filename,size,layers,objects',[x.suggested,[x.width,x.height],x.layers,shapes],[want.name,want.size,want.layers,want.object])
 return x
 }
 await start();await inspect('Open A',a)
 await hist('#tool_undo');await inspect('Blank after undo',blank)
 await saveDoc('blank',blank,'#tool_save')
 await hist('#tool_redo');await inspect('A after redo',a)
 await saveDoc('a-redo',a,'#tool_save_as')
 await start(B,'orb');await inspect('Open B',b)
 const base=(await info()).undo
 await click('#main_button');await choose('#tool_open',[]);await inspect('Cancel Open',b)
 check('Cancel history',(await info()).undo,base)
 await hist('Control+z');await inspect('A after B undo',a)
 await saveDoc('a-return',a,'#tool_save')
 await hist('Control+Shift+z');await inspect('B after redo',b)
 const x=await saveDoc('b-redo',b,'#tool_save_as')
 await shot('b')
 await fresh();await start(x.fn,'orb');await select('orb');await key('ArrowRight');await wait()
 check('Continue editing reopened B',+(await el('orb')).cx,80)
 const edit=await download('b-edit','#tool_save')
 check('Reopened new filename and content',[edit.suggested,+edit.nodes.orb.cx],[path.basename(x.fn),80])
 })
 await flow(size,'new',async({start,click,select,info,shot,check,pg,wait,download,log})=>{
 await start();await select('lark')
 const choose=async choice=>{await click('#main_button');await click('#tool_clear');await click('[part="choice-button"]:text-is("'+choice+'")');await wait();await pg().waitForFunction(()=>document.elementFromPoint(innerWidth/2,innerHeight/2)?.id!=='main_button')}
 await choose('Cancel');const before=await info();log('Cancel New',before)
 check('Cancel retains document',[before.name,before.undo,await pg().locator('#svgcontent #lark').count()],['jewel.svg',1,1])
 await choose('Ok')
 await pg().locator('#svgcontent #lark').waitFor({state:'detached'})
 const after=await info();log('New',after);check('New blank reset',[after.name,after.undo,after.redo],['untitled.svg',0,0]);await shot('clear')
 const e=await download('empty','#tool_save_as');check('Save new empty document',[e.suggested,e.width,e.height,e.nodes.lark],['untitled.svg',...after.size,undefined])
 })
}
async function host(size){
 await flow(size,'host',async({start,click,select,info,pg,check,log,download,drag,shot,el,wait,attr,phone,key})=>{
 await start()
 const drawn=async()=>pg().locator('#svgcontent .layer').last().evaluate(e=>[...e.querySelectorAll('rect,line,path,polyline')].map(n=>[n.localName,n.id]))
 await click('se-text#sidepanel_handle')
 pg().once('dialog',d=>d.accept('Dunes'))
 await click('#layer_new');await wait()
 const layer=await info();check('Add layer',[layer.layer,layer.layers],['Dunes',['Layer 1','Dunes']])
 await shot('layers');await click('se-text#sidepanel_handle')
 await click('#tools_rect');log('Rect tool',await info());await drag([22,48],[91,83])
 const drawnRect=await drawn();log('Rectangle',drawnRect)
 check('Draw rectangle',drawnRect[0]?.[0],'rect')
 await click('#tool_line');await drag([110,92],[202,116])
 const all=await drawn();log('Line',all);check('Draw line',all[1]?.[0],'line')
 await click('#tool_select')
 const rect=all[0][1],line=all[1][1]
 const r=await el(rect),l=await el(line)
 log('Geometry',[r,l]);check('Non-degenerate',r.rect[2]>50&&r.rect[3]>20&&l.rect[2]>65&&l.rect[3]>10)
 await select(rect);await attr('angle','23','Enter');await shot('artwork')
 const x=await download('drawn')
 check('Export upright layers and rotation',[x.layers,x.nodes[rect]?.tag,x.nodes[line]?.tag,/rotate\(23[ ,)]/.test(x.nodes[rect]?.transform||'')],[['Layer 1','Dunes'],'rect','line',true])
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
 await select('silk');const top=async()=>pg().locator('#svgcontent #silk').evaluate(e=>e.getBoundingClientRect().y),y=await top();await key('ArrowDown');await wait()
 check('Arrow moves group',await top(),y+1)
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
 check('Toolbar returns to canvas',[(await info()).mode,(await info()).focus],['select','']);await select('lark');await key('ArrowRight');await wait();check('Canvas arrow after reselection',+(await el('lark')).x,147)
 await select('heel')
 await hist('Control+z');log('keyboard undo',await info())
 check('Keyboard undo',+(await el('lark')).x,146)
 await hist('Control+y');log('keyboard redo',await info())
 check('Keyboard redo',+(await el('lark')).x,147)
 await select('lark');await key('ArrowLeft');await wait()
 check('Retarget after Ctrl+Y',+(await el('lark')).x,146)
 })
}

async function units(size){
 await flow(size,'units',async({start,select,click,pg,key,wait,shot,info,el,check,log,download})=>{
 await start()
 for(const [host,property,input,action,expected] of [
 ['rect_width','width','42px','Enter',42],
 ['rect_height','height','0.25in','Tab',24],
 ['selected_x','x','35mm','Enter',35*96/25.4],
 ['selected_y','y','0.5cm','blur',0.5*96/2.54],
 ['rect_width','width','27pt','Tab',36],
 ['rect_height','height','2pc','Enter',32],
 ['rect_width','width','039','Enter',39]]){
 await select('lark')
 const f='#'+host+' input';await click(f);await key('Control+a')
 const old=await el('lark'),base=(await info()).undo
 await pg().keyboard.type(input)
 const typed=await pg().locator(f).inputValue()
 if(input==='42px')await shot('typed')
 if(action==='blur')await click('#svgcontent #heel');else await key(action)
 await wait()
 const now=await el('lark'),after=(await info()).undo
 const render=now.rect[['x','y','width','height'].indexOf(property)]
 const visible=await pg().locator(f).inputValue()
 log(input,{host,action,typed,before:old[property],visible,after:now[property],render,expected,historyDelta:after-base})
 check(host+' '+input+' '+action,typed===input&&Math.abs(render-expected)<0.1&&after-base===1)
 if(input==='42px'){await shot('committed');const svg=await download('after-px');check('Downloaded 42px width',svg.nodes.lark.rect[2],42)}
 }
 const svg=await download('after-all')
 log('Native export',svg.nodes.lark)
 })
}

async function extras(size){
 await flow(size,'multiline-move',async({start,select,key,hist,el,check,wait,download,fresh,log,shot})=>{
 await start()
 const old={}
 for(const id of ['lines','east']){
 const a=await el(id)
 await select(id+' tspan:last-child');await key('ArrowRight');await wait()
 const next=await el(id);log('after arrow '+id,next)
 check('Move '+id,next.glyphs,a.glyphs.map(([x,y])=>[x+1,y]))
 await hist('#tool_undo');check('Undo multiline '+id,(await el(id)).glyphs,a.glyphs)
 await hist('#tool_redo');check('Redo multiline '+id,(await el(id)).glyphs,next.glyphs)
 old[id]=next
 }
 await shot('rows');const x=await download('rows');await fresh();await start(x.fn)
 for(const id of ['lines','east']){
 const now=await el(id)
 check('Preserve multiline positions '+id,[now.glyphs,now.spans],[old[id].glyphs,old[id].spans])
 await select(id+' tspan:first-child');await key('ArrowLeft');await wait()
 check('Reopened move '+id,(await el(id)).glyphs,now.glyphs.map(([x,y])=>[x-1,y]))
 }
 })
 await flow(size,'group',async({start,select,click,key,el,check,log,pg,info,shot,wait,download})=>{
 await start();await click('#palette-toggle');await click('#palette-multi')
 await select('lark');await select('heel');await click('#palette-multi');await click('#palette-toggle')
 await click('#tool_group_elements')
 const id=(await info()).selected[0]
 const children=async()=>pg().locator('#svgcontent #'+id+' > *').evaluateAll(es=>es.map(e=>e.id).sort())
 check('Group two objects',await children(),['heel','lark'])
 await key('ArrowRight');await wait();await shot('group');log('Group',await el(id))
 await click('#tool_ungroup');check('Ungroup',await pg().locator('#svgcontent #'+id).count(),0)
 const save=await download('ungrouped');check('Ungroup results',save.nodes.lark.rect[0],162)
 })
 await flow(size,'tab-history',async({start,select,key,info,log,el,check,wait,shot})=>{
 await start();await select('lark');await key('ArrowRight');await wait()
 const reach=async id=>{const visited=[];for(let i=0;i<45;i++){await key('Tab');const focus=(await info()).focus;visited.push(focus);if(focus===id)break}
 log('Tab sequence '+id,visited);check('Reach '+id,visited.at(-1),id);return visited.at(-1)===id}
 if(await reach('tool_undo')){
 await key('Enter');await wait();const a=await info()
 check('Enter Undo returns to canvas',[(await el('lark')).x,a.mode,a.focus],['161','select',''])
 if(await reach('tool_redo')){
 await key('Space');await wait();const b=await info()
 check('Space Redo returns to canvas',[(await el('lark')).x,b.mode,b.focus],['162','select',''])
 await select('heel');await key('ArrowDown');await wait();check('Arrow after keyboard toolbar',(await el('heel')).rect[1],12)
 }
 }
 })
}

const suite=[extras,palettes,shiftFlow,transfer,imeTests,typography,documents,host,attributes,toolbar,units]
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
