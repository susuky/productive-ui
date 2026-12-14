const {launch, openEditorPage, selection, snapshot} = require('../../../replay-support/editor.cjs')
const fs=require('node:fs'), path=require('node:path'), http=require('node:http')
const srv = http.createServer((req,res)=>{
 const rel=decodeURIComponent(new URL(req.url,'http://localhost').pathname.slice(1)), file=path.resolve(root,rel)
 if(!file.startsWith(root+'/')||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return}
 const ext=path.extname(file)
 res.setHeader('content-type',({'.svg':'image/svg+xml','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.html':'text/html','.json':'application/json','.png':'image/png','.woff':'font/woff','.woff2':'font/woff2'})[ext]||'application/octet-stream')
 fs.createReadStream(file).pipe(res)
})
let root=path.resolve('../../../reviewed-v23/site'), port
const listen=()=>new Promise(resolve=>srv.listen(0,'127.0.0.1',()=>{port=srv.address().port;resolve()}))
let browser,ctx,p,cdp,mob,width,height,errors=[],original=false
const calm=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
const q=s=>p.locator(s).first(), key=k=>p.keyboard.press(k), type=t=>p.keyboard.type(t)
async function act(s,o={}){let l=typeof s==='string'?q(s):s;await(mob?l.tap(o):l.click(o))}
async function boot(w=1440,orig=false){
 if(browser)await browser.close(); if(!port)await listen()
 original=orig;root=path.resolve(orig?'../../../../../../arena/transfer-fifth/inputs/svg-palettes/app/dist/editor':'../../../reviewed-v23/site')
 width=w;height=({1440:900,390:640,320:480})[w];mob=w<600
 browser=await launch()
 ctx=await browser.newContext({viewport:{width,height},isMobile:mob,hasTouch:mob,deviceScaleFactor:1,acceptDownloads:true,locale:'en-US',permissions:['clipboard-read','clipboard-write']})
 ctx.setDefaultTimeout(4200)
 await page()
}
async function page(){
 p=await ctx.newPage();cdp=await ctx.newCDPSession(p)
 p.on("dialog",async d=>{writeline({label:"dialog",type:d.type(),message:d.message()});await d.accept(d.type()==="prompt"?"Cloud9":undefined)})
 p.on('console',m=>{if(m.type()==='error')errors.push([width,m.text()])});p.on('pageerror',e=>errors.push([width,e.message]))
 await p.route('http://editor.test/**',async route=>{const f=path.resolve(root,'.'+new URL(route.request().url()).pathname);if(f.startsWith(root+'/')&&fs.existsSync(f))await route.fulfill({path:f});else await route.abort()}); await p.goto('http://editor.test/index.html');await p.waitForFunction(()=>window.svgEditor?.isReady,null,{timeout:12000});await calm()
 if(await q('#storage_ok').isVisible()){await act('#storage_ok');await calm()}
}
async function choose(s,file){let [ch]=await Promise.all([p.waitForEvent('filechooser'),act(s)]);await ch.setFiles(file?path.resolve(file):[]);await calm()}
async function open(file='tidal.svg',id='barge'){await act('#main_button');await choose('#tool_open',file);if(id)await q('#svgcontent #'+id).waitFor({state:'attached'});await calm()}
const show=async (basename='probe')=>p.screenshot({path:basename+'.png'})
const out=(...args)=>console.log(...args)
const read=s=>q(s).evaluate(e=>e.outerHTML)
const inspect=async(s='input,button,select,[role=button],[tabindex],se-spin-input')=>p.locator(s).evaluateAll(es=>es.filter(e=>e.getBoundingClientRect().width&&getComputedStyle(e).visibility!=='hidden').map(e=>[e.tagName,e.id||e.className||e.title||e.textContent.slice(0,22),e.value].join(' ')))
const state=async()=>{let a=await snapshot(p);return [a.viewport,a.workarea,a.selected,a.history,await p.evaluate(()=>{let e=document.activeElement;while(e.shadowRoot?.activeElement)e=e.shadowRoot.activeElement;return[e.tagName,e.id,e.value,e.selectionStart,e.selectionEnd,e.selectionDirection]})]}
const shape=async(id,opts={})=>{await act('#svgcontent #'+id,opts);await calm()}
async function stop(){if(browser)await browser.close();srv.close()}
const clipboard=async val=>{let clipboardPage=await ctx.newPage();await clipboardPage.goto('http://127.0.0.1:'+port+'/images/logo.svg');await clipboardPage.evaluate(v=>navigator.clipboard.writeText(v),val);await clipboardPage.close();await p.bringToFront()}
const test=body=>body().catch(e=>out(e.stack.slice(0,800))).finally(async()=>{if(errors.length)out(errors.slice(0,3));await stop()})
const W=+process.env.W,dir=process.env.RUN+'-'+W
fs.mkdirSync(dir,{recursive:true})
const logpath=dir+'/steps.jsonl'
const writeline=data=>fs.appendFileSync(logpath,JSON.stringify(data)+'\n')
const keys=async(...ks)=>{for(let k of ks)await key(k)}
const repeat=async(k,n)=>{while(n-->0)await key(k)}
const button=async action=>{await act('#tool_'+action);await calm()}
const undo=()=>button('undo'),redo=()=>button('redo')
const z=()=>key('Control+z'),y=()=>key('Control+y'),zy=()=>key('Control+Shift+z')
const active=async()=>p.evaluate(()=>{let e=document.activeElement,ids=[e.id||e.tagName];while(e.shadowRoot?.activeElement){e=e.shadowRoot.activeElement;ids.push(e.id)}return ids.join('/')})
const edit=async(s,val,how='type')=>{if(how==='paste')await clipboard(val);await act(s);await key('Control+a');if(how==='paste')await key('Control+v');else if(how==='all')await p.keyboard.insertText(val);else await type(val)}
const attr=async(id,v,commit='Enter',how='type')=>{await edit('#'+id+' input',v,how);if(commit==='other')await shape('stern');else if(commit==='up'||commit==='down')await act('#'+id+' #'+commit+'Button');else if(commit)await key(commit);await calm()}
const snap=async(label,photo=false,detail={})=>{
 let v=await p.evaluate(()=>{
 const $=s=>document.querySelector(s), doc=$('#svgcontent'), ca=window.svgEditor.svgCanvas, hm=ca.undoMgr
 const attrs=e=>Object.fromEntries([...e.attributes].map(a=>[a.name,a.value]))
 const rect=e=>{if(!e)return null;let {x,y,width,height}=e.getBoundingClientRect();return [x,y,width,height]}
 let values={}
 for(let e of document.querySelectorAll('se-spin-input,se-input'))if(e.getBoundingClientRect().width)values[e.id]=e.shadowRoot?.querySelector('input')?.value??e.value
 let glyphs={},elements={}
 for(let e of doc.querySelectorAll('rect,circle,path,line,polyline,polygon,ellipse,text,tspan,g')){let cs=getComputedStyle(e),tag=e.localName
 let data={tag,...attrs(e),color:cs.fill,pen:cs.stroke,box:rect(e)}
 if(tag==='text'||tag==='tspan'){data.content=e.textContent;if(tag==='text'){let a=[];for(let i=0;i<e.getNumberOfChars();i++){let r=e.getExtentOfChar(i);a.push([r.x,r.y,r.width,r.height])}glyphs[e.id]=a}}
 elements[e.id||tag+Object.keys(elements).length]=data}
 let f=document.activeElement, focus=[f.id||f.tagName];while(f.shadowRoot?.activeElement){f=f.shadowRoot.activeElement;focus.push(f.id)}
 let t=$('#text'), pal=$('#palette-list')
 return {viewport:[innerWidth,innerHeight],zoom:visualViewport.scale,doc:attrs(doc),layers:[...doc.querySelectorAll(':scope>g>title')].map(e=>e.textContent),selected:ca.getSelectedElements().filter(Boolean).map(e=>e.id).sort(),history:[hm.getUndoStackSize(),hm.getRedoStackSize(),hm.getNextUndoCommandText()],focus,values,elements,glyphs,text:t?[t.value,t.selectionStart,t.selectionEnd,t.selectionDirection]:null,cursor:$('#text_cursor')&&attrs($('#text_cursor')),mark:$('#text_selectblock')&&attrs($('#text_selectblock')),palette:pal?{active:pal.value,options:[...pal.options].map(e=>e.textContent),colors:[...document.querySelectorAll('#palette-swatches button')].map(e=>e.dataset.color),scope:$('#palette-scope').textContent,multi:$('#palette-multi').getAttribute('aria-pressed')}:null,title:document.title,labels:[...document.querySelectorAll('body *')].filter(e=>!e.childElementCount&&/\.svg$/i.test(e.textContent?.trim())&&e.getBoundingClientRect().width).map(e=>e.textContent.trim()),xml:doc.outerHTML}
 })
 writeline({label,...detail,...v});if(photo)await show(dir+'/'+label)
 return v
}
const download=async(s,name)=>{let [d]=await Promise.all([p.waitForEvent('download',{timeout:4500}),act(s)]);let file=dir+'/'+name;await d.saveAs(file);await calm();writeline({label:'download',file,suggested:d.suggestedFilename(),action:s});return file}
const save=async(name,action='save_as')=>{await act('#main_button');return download('#tool_'+action,name+'.svg')}
const reopen=async(file,id='barge')=>{await boot(W);await open(file,id)}
async function tap(x,y){if(mob)await p.touchscreen.tap(x,y);else await p.mouse.click(x,y)}
async function drag(x,y,dx,dy){
 if(mob){for(let i=0;i<=9;i++){await cdp.send('Input.dispatchTouchEvent',{type:i===0?'touchStart':i<9?'touchMove':'touchEnd',touchPoints:i<9?[{x:x+dx*i/8,y:y+dy*i/8}]:[]});await p.waitForTimeout(16)}}
 else{await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+dx,y+dy,{steps:8});await p.mouse.up()}await calm()
}
async function startText(id='shell',n=1){
 const pt=await q('#svgcontent #'+id).evaluate((e,n)=>{let g=e.getExtentOfChar(n);let a=new DOMPoint(g.x+g.width*.4,g.y+g.height*.55).matrixTransform(e.getScreenCTM());return [a.x,a.y]},n)
 if(mob){await act('#tool_text');await tap(...pt)}else await p.mouse.dblclick(...pt)
 await calm();if(await active()!=='text')throw Error('text focus '+id+' '+JSON.stringify(await state()))
}
const events=async()=>{await p.exposeFunction('recordTextInput',event=>writeline({label:'browser-event',...event}));await p.evaluate(()=>{for(let ev of ['keydown','beforeinput','input','compositionstart','compositionupdate','compositionend','paste','cut'])document.addEventListener(ev,e=>{let t=e.composedPath()[0];if(t.id==='text'||e.type==='paste')window.recordTextInput({type:e.type,key:e.key,ctrl:e.ctrlKey,meta:e.metaKey,inputType:e.inputType,data:e.data,isTrusted:e.isTrusted,selection:[t.value,t.selectionStart,t.selectionEnd,t.selectionDirection]})},true)})}
const compose=async t=>cdp.send('Input.imeSetComposition',{text:t,selectionStart:t.length,selectionEnd:t.length})
const commit=async t=>cdp.send('Input.insertText',{text:t})
const check=async (label,action)=>{try{await action();out(dir,label,'done')}catch(e){writeline({label:'error',where:label,error:e.stack.slice(0,1400)});out(dir,label,'error',e.message.slice(0,380));if(p)await snap('err-'+label,true).catch(()=>{})}}
async function finish(){writeline({label:'browser-errors',errors});await stop();srv.closeAllConnections?.()}
const suite=body=>{fs.writeFileSync(logpath,'');body().catch(e=>{writeline({label:'fatal',error:e.stack});out(e.message)}).finally(finish)}
