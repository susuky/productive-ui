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

const suite=[documents,host,typography]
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
