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
async function flow(b,c,w,id,rec){let p=await c.newPage();let q,receiver,stage='start';
 const mark=step=>{stage=step;rec.stage=stage;log(rec.key,rec)}
 const {role,activate,key,spot,write,drag,focus,exp,clip,read,shot,boot,download,undo,redo}=methods(p,rec,w)
 p.on('pageerror',e=>rec.errors.push(e.message))
 try{
 rec.status=await boot(rec.url);mark('new drawing')
 await activate('files');rec.before=await p.locator('body').ariaSnapshot();assert.ok(!rec.before.includes('Desk'))
 await activate('[new drawing]');await p.locator('input:visible').first().fill('Desk');await key('Enter');await p.waitForURL('**/#/local/Desk');await activate('files')
 mark('box/text/arrow')
 await activate('box');await drag(60,160,250,300);await activate('text');await write(80,210,label);await activate('arrow');await drag(100,330,220,380)
 await shot('drawing');await exp();const original=await read('original',false);assert.ok(original.includes(label));assert.ok(original.trimEnd().split('\n').length>=9)
 mark('download SVG')
 await download('primary');await exp();rec.focus.afterDownload=await focus()
 mark('natural undo redo')
 await undo();await exp();let undone=await read('undoArrow')
 await redo();await exp();let restored=await read('redoArrow')
 rec.checks.undoArrow=undone.includes(label)&&undone!==original;rec.checks.redoArrow=restored===original
 mark('select and delete after export')
 await activate('select');await drag(38,130,270,304);await exp();await exp();rec.focus.beforeDelete=await focus()
 await key('Delete');await exp();let erased=await read('deleteSelection')
 rec.checks.delete=!erased.includes(label)&&erased!==original;await undo();await exp();let undel=await read('undoDelete');rec.checks.undoDelete=undel===original
 mark('Alt+6 after export')
 await key('Alt+6');rec.alt6=await role('text').evaluate(e=>[e.className,e.style.color,e.getAttribute('aria-pressed')]);await write(80,254,'X7');await exp();let changed=await read('marker')
 rec.checks.alt6=changed.includes(label)&&changed.includes('X7');await undo();await exp();let undoMarker=await read('undoMarker');rec.checks.undoMarker=undoMarker===original
 mark('reopen')
 rec.savedURL=p.url();await boot(rec.savedURL);await exp();let reopened=await read('reopened');rec.checks.localReopen=reopened===original
 mark('share')
 await activate('files');let active=role(/^>\s*Desk$/).locator('..');let row=active.getByRole('button',{name:'share',exact:true});if(!await row.count())row=active.locator('..').getByRole('button',{name:'share',exact:true})
 await activate(row);rec.share=await clip();assert.ok(rec.share.startsWith(rec.url+'#/share'))
 mark('fresh read only')
 receiver=await b.newContext(cfg(w));q=await receiver.newPage();q.on('pageerror',e=>rec.errors.push(e.message))
 const f=methods(q,rec,w);await f.boot(rec.share);rec.receivedScreen=await q.locator('body').ariaSnapshot();await f.exp();let shared=await f.read('shared');rec.checks.receiver=shared===original
 mark('fork')
 await f.activate(/^fork & edit$/i);await q.locator('input:visible').first().fill('Local copy');await f.activate(/^fork$/i);await q.waitForURL('**/#/local/**',{timeout:5500});await wait(370);rec.forkURL=q.url()
 await f.activate('text');await f.write(80,254,'F8');await f.exp();let edited=await f.read('editedFork');rec.checks.editFork=edited.includes(label)&&edited.includes('F8')
 await f.undo();await f.exp();let reverted=await f.read('undoFork');rec.checks.undoFork=reverted===original
 await f.redo();await f.exp();let redone=await f.read('redoFork');rec.checks.redoFork=redone===edited&&edited!==original
 mark('fork reopen')
 await f.boot(rec.forkURL);await f.exp();let reopen=await f.read('reopenFork',false);rec.checks.reopenFork=reopen===edited&&reopen.includes('F8')
 await f.download('fork');await f.exp();await receiver.close();receiver=null;q=null
 mark('verify original after fork')
 await boot(rec.savedURL);await exp();let pristine=await read('originalAfterFork');rec.checks.originalPreserved=pristine===original
 mark('finished')
 }catch(e){rec.error=e.stack;const err=q||p;rec.failureUI=(await err.locator('body').ariaSnapshot().catch(String)).slice(0,3000);await err.screenshot({path:rel(rec.key+'-halt.png')}).catch(()=>{})}
 finally{if(receiver)await receiver.close();await p.close();log(rec.key,rec);console.log(rec.key,stage,JSON.stringify(rec.checks),JSON.stringify(rec.error?.slice(0,260)||''))}
}
;(async()=>{const b=await chromium.launch();let c
try{c=await b.newContext(cfg(1440));let contexts=new Map([[1440,c]])
for(let item of SET.split(',')){
 let [id,size]=item.split(':'),w=Number(size),url=LOCAL||lookup.find(x=>x.id==='ninth-'+id).correction
 if(!contexts.has(w))contexts.set(w,await b.newContext(cfg(w)))
 let key=SERIES+'-'+id+'-'+w,rec={key,w,id,url,launchedAt:new Date().toISOString(),browser:b.version(),viewport:calcSize(w),touch:w<500,focus:{},downloads:[],shots:[],errors:[],readback:{},checks:{}}
 await flow(b,contexts.get(w),w,id,rec)
}
}finally{await b.close()}})()
