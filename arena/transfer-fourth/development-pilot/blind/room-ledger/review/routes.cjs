const {chromium}=require('playwright'),path=require('node:path'),fs=require('node:fs'),url=require('node:url');
const dims=JSON.parse(fs.readFileSync('state.json')).viewports,dir=process.argv[2]||'review/routes';
fs.mkdirSync(dir,{recursive:true});
const run=async(browser,name,[width,height])=>{
 const prefix=dir+'/'+name+'-'+width+'x'+height,mobile=width<500;
 const c=await browser.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,offline:true,locale:'zh-TW'}),p=await c.newPage();
 const events=[],wait=t=>p.waitForTimeout(t),room=p.getByRole('heading',{level:2}).first(),tx=p.getByRole('textbox',{name:'備註'}),btn=s=>p.getByRole('button',{name:s,exact:typeof s==='string'}),target=btn(/^選取 3F 306/),sp=btn('選房');
 const write=(event,extra={})=>events.push({event,...extra}),pos=async a=>a.evaluate(el=>{let b=el.getBoundingClientRect(),x=Math.floor(b.left+b.width/2),y=Math.floor(b.top+b.height/2);const hit=document.elementFromPoint(x,y);return {x,y,top:b.top,bottom:b.bottom,dy:scrollY,visible:el===hit||el.contains(hit)}});
 const gesture=async (a,tag,delay=120)=>{const b=await pos(a);write(tag,{...b});if(!b.visible)throw Error('screen miss '+tag);if(mobile)await p.touchscreen.tap(b.x,b.y);else await p.mouse.click(b.x,b.y);await wait(delay)};
 const snap=async tag=>{await p.screenshot({path:prefix+'-'+tag+'.png'});write('snapshot',{tag,dy:await p.evaluate(()=>scrollY)})};
 const read=async tag=>{const r={target:(await room.innerText()).replace(/\s+/g,' '),note:await tx.inputValue(),status:await p.getByRole('radio',{checked:true}).evaluate(e=>e.value),dy:await p.evaluate(()=>scrollY)};write(tag,r);return r};
 const keyboard=async key=>{await p.keyboard.press(key);write('key',{key})};
 const correct=async tag=>{
  const b=await tx.inputValue();await gesture(tx,tag,0);let [start,end,focus]=await tx.evaluate(e=>[e.selectionStart,e.selectionEnd,e===document.activeElement]);await p.keyboard.press('k');
  const now=await tx.inputValue(),expected=b.slice(0,start)+'k'+b.slice(end);write('first-input',{tag,focus,b,start,end,now,success:focus&&now===expected});
  await keyboard('Backspace');write('correction',{tag,restored:(await tx.inputValue())===b});
 };
 let cdp;const swipe=async up=>{
  if(!cdp)cdp=await c.newCDPSession(p);
  const y0=up?Math.floor(height*.8):110,y1=up?110:Math.floor(height*.8),dy0=await p.evaluate(()=>scrollY),x=width-4;
  for(let n=0;n<=12;n++){const y=Math.round(y0+(y1-y0)*n/12);await cdp.send('Input.dispatchTouchEvent',{type:n?'touchMove':'touchStart',touchPoints:[{x,y}]});await wait(15)}
  await wait(95);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await wait(280);write('swipe',{up,dy0,dy:await p.evaluate(()=>scrollY)})
 };
 const reveal=async (loc,up)=>{for(let n=0;n<3&&!(await pos(loc)).visible;n++)await swipe(up)};
 try{
 p.setDefaultTimeout(2000);p.on('dialog',async d=>{write('confirm',{text:d.message()});await d.accept()});
 await p.goto(url.pathToFileURL(path.resolve(name,'index.html')).href);
 if(!mobile){
  const focus=async()=>p.evaluate(()=>{let el=document.activeElement;return [el.tagName,el.getAttribute('aria-label')||el.value||el.innerText?.trim().replace(/\s+/g,' ').slice(0,30),el.type]});
  const advance=async (tag,fn,max=40)=>{let seq=[];for(let n=0;n<max;n++){await p.keyboard.press('Tab');let a=await focus();seq.push(a);if(fn(a)){write(tag,{tabs:seq.length,seq});return}}throw Error('unreached '+tag)};
  await advance('to-status',f=>f[2]==='radio');await keyboard('ArrowLeft');await read('arrow left');await keyboard('ArrowRight');await read('arrow right');await keyboard('ArrowLeft');await advance('to-note',f=>f[0]==='TEXTAREA');await keyboard('End');await keyboard('k');await read('keyboard-entry');await keyboard('Backspace');await advance('to-save',f=>f[0]==='BUTTON'&&f[1].includes('儲存'));await keyboard('Enter');await wait(160);await read('keyboard-saved');await snap('keyboard-save');await p.reload();await wait(120)
 }
 const event=p.waitForEvent('filechooser');await gesture(btn('匯入'),'import');await(await event).setFiles('input/samples/evening-shift.json');await wait(350);await read('arrived');await snap('arrival');
 await correct('first on arrival');await keyboard('Control+End');await p.keyboard.type('！');await read('draft');
 if(mobile&&await sp.isVisible()){
  await gesture(sp,'mode open',340);await snap('mode');await gesture(btn('返回'),'mode return',350)
 }else if(mobile){await reveal(target,true);await snap('mode');if(await p.evaluate(()=>scrollY>0))await swipe(false);await reveal(tx,false)}
 else {await keyboard('Tab');await keyboard('Shift+Tab')}
 await read('after return');await snap('returned');await correct('after mode');await keyboard('Control+End');await keyboard('Backspace');await read('after correction');
 if(mobile&&await sp.isVisible())await gesture(sp,'open to 306',300);
 await reveal(target,true);await snap('before-306');await gesture(target,'touch room 306',500);await snap('after-306');await read('after jumping');if(mobile)await reveal(tx,false);
 await correct('back to field');await p.keyboard.type('門窗正常');await gesture(btn('儲存'),'save',150);await read('saved 306');await gesture(btn('下一間'),'forward',150);await read('forward');await snap('forward');await gesture(btn('上一間'),'reverse',150);await read('reversed');await correct('first after reverse');await keyboard('Control+End');await keyboard('Backspace');await p.keyboard.type('緊');await gesture(btn('儲存'),'save revision');await read('revision');await gesture(btn(/^復原/),'undo revision');await read('revision reverted');await snap('final')
 }catch(e){write('exception',{message:e.stack});console.error(prefix,e.message);try{await snap('exception')}catch{};process.exitCode=1}finally{
 fs.writeFileSync(prefix+'.json',JSON.stringify(events,null,2)+'\n');
 console.log(name,width,height,events.filter(e=>e.event==='swipe').length+' swipes',events.filter(e=>e.event==='first-input'&&e.success).length+' first keys',events.find(e=>e.event==='after return')?.note?.slice(-1),events.find(e=>e.event==='revision reverted')?.note);
 await c.close()
 }
};
(async()=>{const browser=await chromium.launch();try{for(const n of ['P02','P06'])for(const size of dims)await run(browser,n,size)}finally{await browser.close()}})()
