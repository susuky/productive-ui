const fs=require('fs'),path=require('path'),{chromium}=require('playwright'),{pathToFileURL}=require('url'),assert=require('node:assert/strict')
const {OUT,W,LIVE,LOCAL,R,SET='j12:1440,j21:390,j33:320,j36:1440,j15:390,j24:320',SERIES='public'}=process.env
const base=new URL('.',LIVE),lookup=JSON.parse(fs.readFileSync(OUT+'/record-entries.json'))
const label='A&B <C>',wait=t=>new Promise(f=>setTimeout(f,t))
const calcSize=w=>({width:w,height:w===320?480:w===390?640:900})
const cfg=w=>({viewport:calcSize(w),isMobile:w<500,hasTouch:w<500,permissions:['clipboard-write','clipboard-read'],acceptDownloads:true})
const log=(k,x)=>fs.writeFileSync(OUT+'/'+k+'.json',JSON.stringify(x,null,2)+'\n')
const rel=filename=>OUT+'/'+filename
function methods(p,rec,w){const touch=w<500;p.setDefaultTimeout(5800);p.setDefaultNavigationTimeout(20000)
 const role=name=>p.getByRole('button',{name,exact:typeof name==='string'})
 const activate=async x=>{const el=typeof x==='string'||x instanceof RegExp?role(x):x;if(touch)await el.tap();else await el.click();await wait(touch?355:90)}
 const key=async k=>{await p.keyboard.press(k);await wait(100)}
 const spot=async(x,y)=>{if(touch)await p.touchscreen.tap(x,y);else await p.mouse.click(x,y);await wait(130)}
 const write=async(x,y,s)=>{await spot(x,y);await p.keyboard.type(s,{delay:16});await key('Enter')}
 const drag=async(x,y,a,b)=>{
 if(!touch){await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(a,b,{steps:9});await p.mouse.up();await wait(110);return}
 const cd=await p.context().newCDPSession(p)
 const send=(type,touchPoints)=>cd.send('Input.dispatchTouchEvent',{type,touchPoints})
 await send('touchStart',[{x,y}]);for(let i=1;i<=8;i++){await send('touchMove',[{x:x+(a-x)*i/8,y:y+(b-y)*i/8}]);await wait(30)}
 await send('touchEnd',[]);await cd.detach();await wait(1050)}
 const focus=()=>p.evaluate(()=>[document.activeElement.id,document.activeElement.tagName,document.activeElement.textContent.trim().slice(0,30)])
 const exp=async()=>{let elm=role(/^export( ×)?$/i);await activate(elm)}
 const clip=()=>p.evaluate(()=>navigator.clipboard.readText())
 const read=async(name,close=true)=>{
 let btn=role(/copy (text|to clipboard)/i)
 if(!await btn.count())await activate(role(/^(text|text export)$/i).last())
 await activate(btn);const s=await clip();rec.readback[name]=s
 if(close){await exp();rec.focus[name]=await focus()}
 return s}
 const shot=async suffix=>{let file=rec.key+'-'+suffix+'.png';await p.screenshot({path:rel(file)});rec.shots.push(file)}
 const boot=async url=>{let resp=p.url()===url?await p.reload():await p.goto(url);await role('files').waitFor();await wait(3340);return resp.status()}
 const download=async name=>{const dl=p.getByRole('button',{name:/download svg/i}).or(p.getByRole('link',{name:/download svg/i}))
 if(!await dl.isVisible())await activate(/^SVG preview$/i)
 await dl.waitFor();await p.evaluate(()=>document.fonts.ready);let area=await dl.boundingBox();let region=p.getByRole('region',{name:/SVG preview/i})
 let detail={name,button:area,visibleText:(await region.count())?await region.first().innerText():'',layout:await p.evaluate(()=>({x:document.documentElement.scrollWidth,y:document.documentElement.scrollHeight,viewport:[innerWidth,innerHeight]}))}
 rec.downloads.push(detail);await shot(name+'-preview')
 let [d]=await Promise.all([p.waitForEvent('download'),activate(dl)]);let file=rec.key+'-'+name+'.svg';await d.saveAs(rel(file));detail.file=file;detail.suggestedName=d.suggestedFilename();detail.bytes=fs.statSync(rel(file)).size
 }
 const undo=async()=>touch?activate(/undo/i):key('Control+z')
 const redo=async()=>touch?activate(/redo/i):key('Control+Shift+z')
 return {role,activate,key,spot,write,drag,focus,exp,clip,read,shot,boot,download,undo,redo}
}
async function measure(b,run,kind,url,w=1440){
 const id=run.id,key='isolated-'+id+'-'+kind+'-'+w,c=await b.newContext(cfg(w)),p=await c.newPage()
 let rec={key,id,kind,url,w,readback:{},focus:{},shots:[],downloads:[]}
 const {activate,drag,role,exp,focus,key:press,write,read,undo,redo,shot,boot}=methods(p,rec,w)
 try{
 rec.status=await boot(url)
 await activate('box');await drag(60,160,250,300);await activate('text');await write(80,210,label);await activate('arrow');await drag(100,330,220,380)
 await exp()
 if(w===320){
 const sv=role(/^svg preview$/i)
 if(!(await role(/download svg/i).count()))await activate(sv)
 await shot('before-copy')
 if(!await role(/copy (text|to clipboard)/i).count())await activate(role(/^text$/i).last())
 await read('initial',false)
 if(!(await role(/download svg/i).count()))await activate(sv)
 const dl=role(/download svg/i);const r=await dl.boundingBox();rec.button=r;const hit=()=>p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.closest('button')?.innerText||'', [r.x+r.width/2,r.y+r.height/2])
 rec.hitWhileToast=await hit();let start=Date.now();await p.getByText('copied to clipboard',{exact:true}).waitFor({state:'hidden',timeout:6500});rec.msUntilGone=Date.now()-start;await wait(210);await shot('after-copy');rec.hitAfter=await hit();return rec
 }
 let original=await read('original')
 await undo();await exp();let undone=await read('undo')
 await redo();await exp();let redone=await read('redo')
 let previous=await role('text').evaluate(e=>[e.className,e.style.color]);await press('Alt+6');let current=await role('text').evaluate(e=>[e.className,e.style.color]);rec.switchToText={previous,current}
 await write(80,254,'U5');await exp();let marked=await read('afterShortcut')
 rec.checks={valid:original.includes(label)&&original.includes('►'),undo:!undone.includes('►')&&undone.includes(label),redo:original===redone,shortcut:marked.includes('U5')&&marked.includes(label)}
 }catch(e){rec.error=e.stack;rec.ui=(await p.locator('body').ariaSnapshot()).slice(0,1400)}
 finally{await c.close();log(key,rec);console.log(id,kind,w,rec.checks||rec.msUntilGone,rec.error?.slice(0,140)||'')}
 return rec
}
;(async()=>{const b=await chromium.launch();try{
const targets=lookup.filter(x=>x.correction)
const queue=targets.flatMap(r=>[[r,'first',r.entry],[r,'corrected',r.correction]]);queue.push(...targets.filter(x=>['ninth-j33','ninth-j24'].includes(x.id)).map(x=>[x,'toast',x.correction,320]))
async function processQueue(){const isolated=await chromium.launch();try{let item;while(item=queue.shift()){if(item[1]!=='toast')await measure(isolated,...item)}}finally{await isolated.close()}}
await Promise.all([processQueue(),processQueue(),processQueue()])
}finally{await b.close()}})()
