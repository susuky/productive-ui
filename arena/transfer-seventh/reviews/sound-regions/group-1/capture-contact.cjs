const {base,out,fs,path,now,save,run,aliases,sizes,Work,wait,wave,editButton}=require('./common.cjs')
const original=path.join(base,'original'),judging=path.join(base,'judging')
const parse=file=>JSON.parse(fs.readFileSync(file,'utf8'))
const sample=parse(path.join(original,'session.json')),oracle=parse(path.join(judging,'oracle.json'))
const row=id=>'#regions [data-id="'+id+'"]'
const dataSel=id=>row(id)+' button:first-child'
const action=(id,label)=>row(id)+' [aria-label^="'+label+' "]'
const r4=j=>j.regions.find(r=>r.id==='R04')
const pair=r=>[r.startMs,r.endMs]
async function screen(a,id,ms=120){
 let shot=await a.shot(id,ms),shown=await a.p.evaluate(()=>{
 let q=s=>document.querySelector(s)
 let rows=[...document.querySelectorAll('#regions article')].filter(e=>e.getClientRects().length).map(r=>({id:r.dataset.id,selected:r.querySelector('button')?.getAttribute('aria-pressed'),text:r.innerText}))
 let controls=[...document.querySelectorAll('#preview,#details,#edit,#edit-selected,#range,#identity,#active-name,#current-id,#selection [data-part],#waveform [aria-pressed="true"],#selection .handle')].filter(e=>e.getClientRects().length).map(e=>[e.innerText,e.ariaLabel,e.getAttribute('aria-valuetext')])
 let form=q('#editor')?.open?Object.fromEntries(['label','start','end','note'].map(id=>[id,q('#'+id).value])):null
 return {rows,controls,filter:q('#find').value,form,error:q('#error')?.innerText,focus:document.activeElement.id,body:q('body').innerText}
 })
 a.record('observed UI',{shot,...shown});return shown
}
async function edit(a,data){await a.edit();for(let [field,v] of Object.entries(data))await a.type('#'+field,v);await a.submit()}
async function reset(a){await a.context();await a.loc('#regions [data-id="R03"]').waitFor();await wait(120)}
async function check1(a){
 await a.context('original/product');await a.open(path.join(judging,'upgrade-session.json'));await screen(a,'01-starter')
 await a.download('01-starter')
 await a.tab();await screen(a,'01-upgraded');await a.download('01-upgraded')
 for(let i=1;i<=3;i++){await a.act('#undo');await screen(a,'01-undo'+i);await a.download('01-undo'+i)}
}
async function check23(a){
 await reset(a)
 await screen(a,'02-sample')
 await a.type('#find','Bell');await screen(a,'02-two')
 for(let id of ['R02','R03']){await a.act(a.loc(row(id)+' button').first(),'select '+id);await screen(a,'02-'+id);await a.download('02-'+id)}
 await a.type('#find','');await screen(a,'02-clear')
 const trace={events:[],samples:[]};a.log.media=trace
 a.p.on('console',m=>{let s=m.text();if(s.startsWith('MEDIA ')){let event=JSON.parse(s.slice(6));trace[event.what==='tick'?'samples':'events'].push(event)}})
 await a.p.waitForFunction(()=>document.querySelector('audio').readyState>=3)
 await a.loc('audio').evaluate(el=>{
 const emit=what=>console.debug('MEDIA '+JSON.stringify({what,ms:el.currentTime*1000,wall:performance.now(),paused:el.paused,ready:el.readyState,rate:el.playbackRate,played:Array.from({length:el.played.length},(_,i)=>[el.played.start(i)*1000,el.played.end(i)*1000])}))
 for(const name of ['seeking','seeked','play','playing','pause','waiting','ended']) el.addEventListener(name,()=>emit(name))
 setInterval(()=>emit('tick'),32);emit('ready')
 })
 async function mediaAct(name,s){trace.events.push({what:name,wall:await a.p.evaluate(()=>performance.now())});await a.act(s)}
 await mediaAct('normal-start','#play');await wait(475);await mediaAct('normal-pause','#play');await wait(165)
 await mediaAct('seek-R02',action('R02','Seek'));await screen(a,'03-seek')
 await mediaAct('pick-R03',a.loc(row('R03')+' button').first());await mediaAct('preview-R03','#preview');await wait(450);await screen(a,'03-preview')
 await wait(1020);await screen(a,'03-stop')
 await mediaAct('seek-R03',action('R03','Seek'));await wait(155)
 await mediaAct('replay','#play');await wait(2020);await screen(a,'03-replay');await mediaAct('end','#play');await wait(110)
 await a.close();save(path.join(a.dir,'03-clock.json'),trace);delete a.log.media
 console.log(a.alias,'media',trace.events.map(e=>e.what+'@'+Math.round(e.ms||0)).join(' '))
}
async function check5(a){
 await reset(a);await a.pick('R04');await edit(a,{start:5073,end:10041})
 await screen(a,'05-valid');await a.download('05-valid')
 for(let [i,[start,end]] of oracle.invalidR04.entries()){
 const id='05-bad'+(i+1)
 await a.edit()
 for(let [k,v] of Object.entries({start,end})){if(await a.loc('#'+k).inputValue()!==String(v))await a.type('#'+k,v)}
 await a.act('button[type=submit]')
 let visible=await screen(a,id)
 if(visible.form)await a.act(a.alias==='W07'?'#discard':'#cancel')
 await a.download(id)
 }
 await a.tab();await screen(a,'05-reopen');await a.download('05-reopen');await a.act('#undo');await screen(a,'05-undo');await a.download('05-undo')
}
async function check6(a){
 await reset(a);await a.pick('R03');await screen(a,'06-select')
 await a.type('#find','Bell');await screen(a,'06-find');await a.type('#find','');await screen(a,'06-clear')
 await a.edit();await a.type('#note','East gate draft 47');await a.p.keyboard.press('Shift+Tab');await a.p.mouse.wheel(0,160);await wait(110);await a.p.keyboard.press('Tab');await screen(a,'06-draft')
 await a.act({W24:'#close-edit',W07:'#close',W34:'#keep',W10:'#close'}[a.alias]);await screen(a,'06-kept');await a.download('06-kept')
 await a.pick('R02');await a.edit();await screen(a,'06-R02');await a.act('#cancel')
 await a.pick('R03');await a.edit();await screen(a,'06-resume');await a.submit();await a.download('06-committed')
 await a.edit();await a.type('#note','Withdraw this change');await screen(a,'06-withdraw');await a.act(a.alias==='W07'?'#discard':'#cancel');await screen(a,'06-discarded');await a.download('06-final')
 await a.edit();await screen(a,'06-confirm')
}
async function check7(a){
 await reset(a)
 const p=a.p
 async function reach(selector){
 let steps=[]
 for(let i=0;i<95;i++){
 const focus=await p.evaluate(selector=>{const e=document.activeElement;return {at:e.matches(selector),id:e.id,tag:e.tagName,aria:e.ariaLabel,text:e.tagName==='BUTTON'?e.innerText:undefined}},selector)
 steps.push(focus)
 if(focus.at){a.record('Tab to',{selector,tabs:i,steps});return}
 await p.keyboard.press('Tab')
 }
 a.record('keyboard target not reached',{selector,steps});throw Error('Tab cycle '+selector)
 }
 async function activate(s){await reach(s);a.record('press Enter',{target:s});await p.keyboard.press('Enter');await wait(135)}
 async function fill(s,text){await reach(s);await p.keyboard.press('Control+a');await p.keyboard.type(text,{delay:16});a.record('keyboard type',{target:s,expected:text,actual:await a.loc(s).inputValue()})}
 async function exportKey(id){
 await screen(a,id);await reach('#save')
 const [file]=await Promise.all([p.waitForEvent('download',{timeout:4500}),p.keyboard.press('Enter')])
 let dest=path.join(a.dir,id+'.json');await file.saveAs(dest)
 const data={file:path.relative(out,dest),suggested:file.suggestedFilename(),bytes:fs.statSync(dest).size,at:now()}
 a.log.downloads.push(data);a.record('keyboard Enter download',data)
 return parse(dest)
 }
 await activate('#add');await fill('#label','Rail');await fill('#start','11231');await fill('#end','12367');await fill('#note','Platform')
 await screen(a,'07-dialog');await activate('button[type=submit]');const added=await exportKey('07-added')
 const rail=added.regions.find(r=>r.label==='Rail')
 if(!rail)throw Error('Rail was not saved')
 await activate(action(rail.id,'Edit'));await fill('#note','Platform 2');await activate('button[type=submit]');await exportKey('07-edited')
 await activate(action(rail.id,'Delete'));await exportKey('07-deleted')
 await activate('#undo');await exportKey('07-undo')
}
async function check810(a){
 await reset(a);await a.open(path.join(original,'session.json'));await screen(a,'08-open')
 await edit(a,{start:1237,end:3429,note:'Opening take.'})
 await a.pick('R03');await edit(a,{note:oracle.H.find(r=>r.id==='R03').note})
 await a.type('#find','Bell');await screen(a,'08-filter')
 let file=await a.download('08-H');await screen(a,'09-filter');await a.download('09-H','csv')
 await a.context();await a.open(file);await screen(a,'10-received',3450);await a.download('10-received')
 await a.act('#undo');await screen(a,'10-undo');await a.download('10-undo')
 await a.pick('R02');await edit(a,{start:4153,end:6254});await screen(a,'10-continued');await a.download('10-continued')
}
async function gesture(a,part,wanted,before,cdp,trace,id){
 const mini=a.touch&&a.alias==='W07'&&part==='move',zoom=a.touch&&a.alias==='W07'&&!mini
 const plot=mini?'#overview':a.alias==='W24'?'#waveform':wave[a.alias]
 const holder=({W24:'#plot [data-id="R04"]',W10:'#waveform [data-id="R04"]',W07:'#selection',W34:'#selection'})[a.alias]
 const sel=mini?'#overview [data-id="R04"]':holder+' [data-part="'+part+'"]'
 const l=a.loc(sel);await l.waitFor({state:'visible'})
 const axis=async()=>a.p.evaluate(({plot,sel,zoom})=>{
 let q=s=>document.querySelector(s)
 let box=q(plot).getBoundingClientRect()
 let t=zoom?[...document.querySelectorAll('#ticks .major')].map(e=>({time:parseFloat(e.innerText)*1000,pos:parseFloat(e.style.left)/100,x:e.getBoundingClientRect().x})).filter(x=>isFinite(x.time)):[]
 let span=20000,origin=0
 if(zoom&&t.length>=2){
 let u=t[0],v=t.at(-1);span=Math.round((v.time-u.time)/(v.pos-u.pos));origin=Math.round(u.time-u.pos*span)
 }
 return {plot,surface:box.toJSON(),width:box.width,span,origin,end:origin+span,zoom:20000/span,scroll:{window:[scrollX,scrollY],local:[q(plot).scrollLeft,q(plot).scrollTop]},ticks:t,control:q(sel)?.getBoundingClientRect()?.toJSON(),viewport:[innerWidth,innerHeight],scale:visualViewport.scale}
 },{plot,sel,zoom})
 let startAxis=await axis()
 if(zoom&&startAxis.ticks.length<2)throw Error('Insufficient visible ticks')
 let {width,span,control}=startAxis
 let dx=Math.round(wanted*width/span),x=Math.round(control.x+control.width/2),y=Math.round(control.y+control.height/2)
 if(x+dx<5)x=Math.min(Math.ceil(control.x+control.width)-3,5-dx)
 if(x+dx>a.width-5)x=Math.max(Math.ceil(control.x)+3,a.width-5-dx)
 dx=Math.max(3-x,Math.min(a.width-3-x,dx))
 const hit=await a.p.evaluate(([x,y,sel])=>{let e=document.elementFromPoint(x,y);return {matched:!!e?.closest(sel),target:e?.outerHTML?.slice(0,260)}},[x,y,sel])
 if(!hit.matched)throw Error('hit mismatch '+JSON.stringify({hit,sel,x,y,control}))
 let startIndex=trace.length,requests=[]
 if(!a.touch)await a.p.mouse.move(x,y)
 const send=async(type,x,y)=>{
 requests.push({type,at:now(),x,y})
 if(a.touch){const method={down:'touchStart',move:'touchMove',up:'touchEnd'}[type]
 await cdp.send('Input.dispatchTouchEvent',{type:method,touchPoints:type==='up'?[]:[{id:1,x,y,radiusX:3,radiusY:3,force:1}]})
 }else if(type==='move')await a.p.mouse.move(x,y)
 else if(type==='down')await a.p.mouse.down();else await a.p.mouse.up()
 }
 await send('down',x,y);await wait(55)
 for(let k=1;k<=14;k++){
  if(k===14&&part==='end'&&a.width===320&&a.alias==='W10'){
   for(const step of [0.75,0.5,0.25]){await send('move',x+dx-step,y);await wait(30)}
  }
  await send('move',x+Math.round(k*dx/14),y);await wait(23)
 }
 let releaseAxis=await axis();await send('up',x+dx,y);await wait(245)
 let events=trace.slice(startIndex),down=events.find(e=>e.type==='pointerdown'),up=events.find(e=>e.type==='pointerup'),afterAxis=await axis()
 const baseId=id+'-'+part
 await screen(a,baseId);let file=await a.download(baseId),j=parse(file),post=r4(j)
 let raw=down&&up?(releaseAxis.origin+(up.x-releaseAxis.surface.x)*releaseAxis.span/releaseAxis.width)-(startAxis.origin+(down.x-startAxis.surface.x)*span/width):null
 let expected=raw!==null?[before.startMs+(part==='end'?0:Math.round(raw)),before.endMs+(part==='start'?0:Math.round(raw))]:null
 let error=expected&&pair(post).map((v,i)=>v-expected[i]),epsilon=Math.ceil(releaseAxis.span/releaseAxis.width)
 let measurements={part,nominal:wanted,mode:a.touch?'touch':'mouse',snap:'未提供吸附開關或明示固定格線，連續毫秒',startAxis,releaseAxis,afterAxis,hit,requests,events,before:pair(before),down,release:up,rawDelta:raw,rawTarget:raw===null?null:[before.startMs+(part==='end'?0:raw),before.endMs+(part==='start'?0:raw)],expected,actual:pair(post),error,epsilon,actualDuration:post.endMs-post.startMs,file:path.relative(out,file)}
 a.log.gestures.push(measurements);save(path.join(a.dir,baseId+'-gesture.json'),measurements)
 console.log(a.alias,id,part,'expected',expected,'got',pair(post),'err',error,'eps',epsilon)
 return post
}
async function checkDrag(a,id){
 await reset(a);await a.pick('R04');await wait(350);await screen(a,id+'-selected')
 const trace=[],cdp=await a.ctx.newCDPSession(a.p);a.log.gestures=[];a.log.inputTrace=trace
 a.p.on('console',m=>{const s=m.text();if(s.startsWith('INPUT '))trace.push(JSON.parse(s.slice(6)))})
 await a.p.evaluate(()=>{

 // The overview redraw can detach the original contact before the document sees touchend.
 document.addEventListener('touchstart',begin=>{
  begin.target.addEventListener('touchend',e=>{
   if(e.target.isConnected)return
   const c=e.changedTouches[0]
   console.debug('INPUT '+JSON.stringify({type:e.type,trusted:e.isTrusted,target:e.target.id||e.target.className?.baseVal||e.target.className,time:e.timeStamp,x:c.clientX,y:c.clientY,contactId:c.identifier,touches:e.touches.length,scrollX,scrollY,detachedTarget:true}))
  },{once:true,passive:true})
 },{capture:true,passive:true})
 for(const t of ['pointerdown','pointermove','pointerup','pointercancel','touchstart','touchmove','touchend','touchcancel','mousedown','mousemove','mouseup'])document.addEventListener(t,e=>{
 let c=e.changedTouches?.[0]||e
 console.debug('INPUT '+JSON.stringify({type:t,trusted:e.isTrusted,target:e.target.id||e.target.className?.baseVal||e.target.className,time:e.timeStamp,x:c.clientX,y:c.clientY,pointerType:e.pointerType,pointerId:e.pointerId,contactId:c.identifier,touches:e.touches?.length,scrollX,scrollY}))
 },{capture:true,passive:true})
 })
 let prior=r4(sample)
 for(let [part,wanted] of [['move',-7000],['start',-1500],['end',1200]]){
 try{prior=await gesture(a,part,wanted,prior,cdp,trace,id)}catch(e){
 let shot=await a.shot(id+'-'+part+'-issue');a.log.firstFailures.push({part,error:e.stack,shot});console.log(a.alias,id,part,'error',e.message.slice(0,320))
 }
 }
 if(a.touch){
 await a.edit();await a.type('#start',5073);await a.type('#end',10041);await screen(a,id+'-fields');await a.submit();await screen(a,id+'-exact');await a.download(id+'-exact')
 }
}
const demand=process.argv.slice(2)
run(async(browser,origin)=>{
for(const w of aliases){
 for(const [id,fn,size] of [['01',check1],['02-03',check23],['04',checkDrag],['05',check5],['06',check6],['07',check7],['08-10',check810],['11',checkDrag,sizes[1]],['12',checkDrag,sizes[2]]]){
 if(demand.length&&!demand.includes(w+'-'+id)&&!demand.includes(w))continue
 let a=new Work(browser,origin,w,size||sizes[0],process.env.CORE_FOLDER||'core')
 a.log.branch=id
 try{await fn(a,id);console.log(now(),w,id,'done',a.log.firstFailures.length,'retries')}
 catch(e){a.log.failure={at:now(),error:e.stack,shot:await a.shot(id+'-blocked').catch(()=>null)};console.log(w,id,'ERROR',e.message.slice(0,500))}
 finally{await a.finish(id+'-log')}
 }
}
}).catch(e=>{console.error(e);process.exitCode=1})
