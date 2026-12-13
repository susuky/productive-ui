'use strict'
const {launch,editor,screens,selection}=require('../../../replay-support/editor.cjs')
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

async function compare(size){
 const tasks=[['rect_width','width','42px','Enter',42],['rect_height','height','0.25in','Tab',24],['selected_x','x','35mm','Enter',35*96/25.4],['selected_y','y','0.5cm','blur',0.5*96/2.54],['rect_width','width','27pt','Tab',36],['rect_height','height','2pc','Enter',32],['rect_width','width','039','Enter',39],['rect_width','width','42px','Enter',42,'atomic'],['selected_x','x','35mm','Tab',35*96/25.4,'atomic']]
 for(const [host,property,input,action,expected,mode='type'] of tasks)await flow(size,'unit-'+input+'-'+mode,async({start,select,click,pg,key,wait,shot,info,el,check,log,download})=>{
 await start();await select('lark')
 const f='#'+host+' input';await click(f);await key('Control+a')
 const old=await el('lark'),base=(await info()).undo
 if(mode==='atomic')await pg().keyboard.insertText(input);else await pg().keyboard.type(input)
 const typed=await pg().locator(f).inputValue()
 await shot('typed')
 if(action==='blur')await click('#svgcontent #heel');else await key(action)
 await wait()
 const now=await el('lark'),after=(await info()).undo
 const index=['x','y','width','height'].indexOf(property),render=now.rect[index]
 const visible=await pg().locator(f).inputValue()
 log('measurement',{host,action,mode,input,typed,before:old[property],visible,after:now[property],render,expected,historyDelta:after-base})
 check('Applied value',Math.abs(render-expected)<0.1)
 await shot('committed')
 const saved=await download('observed')
 log('downloaded rect',saved.nodes.lark)
 check('Saved value',Math.abs(saved.nodes.lark.rect[index]-expected)<0.1)
 })
}

const suite=[compare]
;(async()=>{
 browser=await launch()
 renderCtx=await browser.newContext({viewport:{width:960,height:720}})
 try{
 for(const test of suite)await Promise.all(sizes.map(size=>test(size)))
 }finally{
 await browser.close()
 const tally={time:new Date().toISOString(),version:process.argv[4]||'document-history-v12',passed:results.filter(r=>r.ok).length,total:results.length,checks:results.flatMap(r=>r.checks).length,failed:results.filter(r=>!r.ok).map(r=>[r.w,r.name,r.checks.filter(x=>!x.ok).map(x=>x.label),r.exception?.step,r.errors]),results}
 write('results.json',tally)
 console.log('RESULT',tally.passed,tally.total,tally.checks)
 if(tally.failed.length)process.exitCode=1
 }
})().catch(e=>{console.error(e);process.exitCode=2})
