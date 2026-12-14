const {fs,path,root,names,sizes,base,dot,E,W,save,make,logInit,launch}=require('./base.cjs'),{flow}=require('./flow.cjs')
const revised=E.split('\n')[0]+'\n已核，保留原圖'
async function readUI(x){
 return x.p.evaluate(()=>{
  const first=q=>document.querySelector(q), get=q=>first(q)?.innerText?.trim(), g=first('g.node'), svg=g?.ownerSVGElement, m=svg?.querySelector('g.svg-pan-zoom_viewport')?.getAttribute('transform'), coords=n=>{let r=n?.getBoundingClientRect();if(r)return [r.x,r.y,r.width,r.height].map(v=>Number(v.toFixed(2)))}
  return {id:get('#selected code,#identity,#node-id'),label:get('#selected h1,#label,#node-name'),note:first('#note')?.value,engine:first('#engine select')?.value,format:first('#format select')?.value,
  incoming:get('#incoming,.incoming > div'),outgoing:get('#outgoing,.outgoing > div'),matrix:m,svgBounds:coords(svg),
  nodes:[...document.querySelectorAll('g.node')].map(n=>[n.querySelector('title')?.textContent,n.getAttribute('aria-label'),coords(n)]),
  dotCursor:first('#editor .ace_cursor')?.style.cssText,editor:get('#editor .ace_text-layer'),focus:document.activeElement?.id||document.activeElement?.className?.baseVal||document.activeElement?.className,
  output:get('#review')?.slice(0,180),url:location.href}
 })
}
const camera=async(x,mark)=>{
 let {p,wait,trace,act,mobile}=x
 let pre=await readUI(x)
 await act('button[aria-label="Zoom in"]');await wait(230);let zoom=await readUI(x)
 let [sx,sy,sw,sh]=zoom.svgBounds, start=await p.evaluate(([sx,sy,sw,sh])=>{
 for(const u of [.24,.35,.5,.62,.15,.08,.45,.7]){
  for(const v of [.36,.42,.48,.56,.62,.65,.71,.32]){
    let x=Math.round(sx+u*sw),y=Math.round(sy+v*sh),hit=document.elementFromPoint(x,y)
    if(hit?.closest('svg')?.querySelector('g.node')&&!hit.closest('.node,.edge'))return [x,y,hit.tagName]
  }
 }
 },zoom.svgBounds)
 if(!start)throw Error('No empty graph point for pan')
 let [ox,oy]=start;trace(['pan gesture',start,36,20])
 if(mobile){
  const session=await p.context().newCDPSession(p)
  const send=(type,i)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:type=='touchEnd'?[]:[{x:ox+36*i/8,y:oy+20*i/8}]})
  await send('touchStart',0);for(let i=1;i<=8;i++){await send('touchMove',i);await wait(18)}await send('touchEnd',8);await session.detach()
 }else{await p.mouse.move(ox,oy);await p.mouse.down();await p.mouse.move(ox+36,oy+20,{steps:9});await p.mouse.up()}
 await wait(200);let pan=await mark('06-pan')
 await x.view('dot');await mark('06-dot');await x.view(mobile?'diagram':'split');await wait(230);let back=await mark('06-back')
 await act('button[aria-label^="Fit "]');await wait(180);let fit=await readUI(x)
 return {before:pre,zoom,pan,back,fit}
}
async function core(b,a,s,folder){
 const dir=folder+'/'+a+'-'+s[0];fs.mkdirSync(dir,{recursive:true})
 const log={...logInit(),started:new Date().toISOString(),alias:a,size:s,steps:[],observed:{},failures:[],downloads:[]}
 let x,phase='setup',mobile=s[0]<500
 const noteEvent=event=>{log.steps.push(event);save(dir+'/trace.json',log)}
 const start=async(name,url,view=s)=>{if(x)await x.ctx.close();noteEvent(['new context',name,view,url||base]);x=await flow(b,a,view,dir,log,url||base);mobile=x.mobile;noteEvent(['viewport',name,await x.vp()])}
 const mark=async name=>{await x.shot(name);let info=await readUI(x);log.observed[name]=info;noteEvent(['capture',name,info.id,info.note]);return info}
 const problem=async(what,e)=>{let n='issue-'+(log.failures.length+1);log.failures.push({phase:what,error:e.stack||String(e),evidence:n});console.log(a,s[0],what,'issue',String(e).slice(0,200));try{await mark(n)}catch{}}
 const attempt=async(what,fn)=>{try{return await fn()}catch(e){await problem(what,e)}}
 const openFormats=async()=>{await x.menu();if(a=='Y14'&&!await x.l('#format select').isVisible())await x.act('#export')}
 const closeFormats=async()=>{await x.dismiss();if(a=='Y14'&&await x.l('#format select').isVisible())await x.act('#export')}
 const chooseFormat=async fmt=>{await openFormats();if(await x.l('#format select').inputValue()!=fmt)await x.choose('#format select',fmt);await x.wait(290);await closeFormats()}
 const output=async(fmt,n)=>{
  await chooseFormat(fmt);await x.wait(140);await mark(n);await openFormats()
  let info=await x.l('#download').evaluate(el=>({href:el.href.slice(0,90),suggest:el.download,visible:!!el.offsetWidth}))
  noteEvent(['native link',fmt,info])
  const f=await x.dl('#download',n);log.downloads.push({name:n,format:fmt,path:f});await closeFormats();return f
 }
 const review=async n=>{let f=await x.saveReview(n);log.downloads.push({name:n,format:'review',path:f});return f}
 const visit=async (id,name)=>{await x.pick(id);let info=await mark(name);if(info.id!==id){await problem(name,'selected '+info.id+' after '+id+' hit');await x.act('button[aria-label^="Fit "]');await x.wait(250);await x.pick(id);info=await mark(name+'-after-fit')}return info}
 const key=async k=>{noteEvent(['key',k]);await x.p.keyboard.press(k)}
 const editDOT=async(prefix)=>{
   await x.view('dot');await x.act('#editor .ace_content',{position:{x:30,y:18}});await key('Control+End');await x.p.keyboard.insertText('// '+prefix+' 北場');noteEvent(['DOT append','// '+prefix+' 北場']);await x.wait(460)
   await mark(prefix+'-added');await x.view(mobile?'diagram':'split');await x.wait(390);await mark(prefix+'-rerender');await x.view('dot')
   if(mobile)await x.act('#undo');else{await x.act('#editor .ace_content',{position:{x:28,y:8}});await key('Control+z')}
   await x.wait(460);await mark(prefix+'-undo');await x.view(mobile?'diagram':'split');await x.wait(410);await mark(prefix+'-restored')
 }
 try{
 await start('sender');log.viewport=await x.vp()
 phase='G02';await x.example();await mark('01-example');await x.loadGraph();await mark('02-loaded');await attempt('G02-svg',()=>output('svg','02-dot'))
 phase='G03';await visit('east','03-east')
 phase='G04';await x.input(E,'#note');await mark('04-east');await visit('west','04-west-initial');await x.input(W,'#note');await mark('04-west');await visit('east','04-east-back');await visit('west','04-west-back');await visit('east','04-reselected')
 phase='G05';await editDOT('05-dot');await visit('east','05-eastern')
 phase='G06';await x.engine('neato');await mark('06-neato');log.camera=await attempt('G06-pan',()=>camera(x,mark))
 await attempt('G06-raw',async()=>{await openFormats();await x.act('#raw');await closeFormats();await x.wait(340);await mark('06-raw');await openFormats();await x.act('#raw');await closeFormats();await x.wait(360);await mark('06-return')})
 phase='G07';await visit('east','07-ready');const file=await review('07-saved');log.savedURL=x.p.url();await x.p.reload({waitUntil:'load',timeout:10000});await x.wait(660);await mark('07-local-reopen');await review('07-reopened')
 phase='G11';let pending=log.blocked.length;await x.act('#share');await x.wait(480);log.shareURL=await x.l('#shareurl').inputValue();log.shareRequests=log.blocked.slice(pending);await mark('11-share');fs.writeFileSync(dir+'/share-url.txt',log.shareURL+'\n');await x.act(a=='Y22'?'#copy-link':'#copy');await x.wait(100);log.copiedURL=await x.p.evaluate(()=>navigator.clipboard?.readText().catch(()=>null));await mark('11-copy')
 phase='G08';await start('file receiver');await x.open(file);await mark('08-file-receiver');await review('08-received')
 phase='G09';await x.act('#note');await key('Control+End');await key('Shift+Home');await x.p.keyboard.insertText('已核，保留原圖');noteEvent(['replace final line','已核，保留原圖']);await x.wait(300);let edited=await mark('09-edited')
 if(edited.note!==revised){await problem('G09-edit','line selection result '+edited.note);await x.input(revised,'#note');await mark('09-full-replacement')}
 await visit('west','09-west');await visit('east','09-east-back');let editedFile=await review('09-edited')
 await start('edited file receiver');await x.open(editedFile);await mark('09-reopened')
 await editDOT('09-native');await review('09-final')
 phase='G10';for(let fmt of ['svg','png','json','xdot','plain','ps'])await attempt('G10-'+fmt,()=>output(fmt,'10-'+fmt))
 await attempt('G10-back',async()=>{await chooseFormat('svg');await x.wait(220);await mark('10-return');await review('10-review')})
 phase='G11 neato link';await start('URL receiver',log.shareURL,s[0]==1440?sizes[2]:s[0]==390?sizes[0]:sizes[1]);await mark('11-url-opened');await review('11-url-received')
 await visit('west','11-west');await visit('east','11-east');await x.input(revised,'#note');await mark('11-edited');let refile=await review('11-url-edited')
 await start('URL edit file receiver',base,s);await x.open(refile);await mark('11-reopened');await review('11-url-final')
 phase='G12';await visit('east','12-target');await editDOT('12-after');await review('12-final')
 log.finished=new Date().toISOString()
 }catch(e){await problem(phase,e)}
 finally{save(dir+'/trace.json',log);if(x)await x.ctx.close()}
 console.log(a,s[0],log.finished||'stopped',log.failures.length,log.downloads.length,log.errors.length)
}
;(async()=>{let b=await launch();for(let a of names)for(let s of sizes)if(!process.argv[3]||process.argv[3].includes(a+'-'+s[0]))await core(b,a,s,process.argv[2]||'core');await b.close()})().catch(e=>{console.error(e);process.exit(1)})
