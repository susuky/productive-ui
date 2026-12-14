const {main,path,pause,shot,snap,save}=require('./base.cjs'),fs=require('node:fs');
const state=async (p,small=false)=>p.evaluate(small=>{
 function describe(e){
  const r=e.getBoundingClientRect(),{x,y,width:w,height:h}=r;
  const label=e.tagName==='SELECT'?e.selectedOptions[0]?.text:e.tagName==='BODY'?'body':e.getAttribute('aria-label')||e.innerText?.trim()||e.querySelector('img')?.alt||e.title||e.placeholder||'';
  const round=n=>Math.round(n*10)/10;
  const nav=document.querySelector('#conditions-tab')?.getBoundingClientRect(),top=nav&&nav.y<12&&y>nav.y+8?nav.bottom+4:0,
    box=Array.from(e.getClientRects()).map(q=>[Math.max(0,q.x),Math.max(top,q.y),Math.min(innerWidth,q.right),Math.min(innerHeight,q.bottom)]).find(([l,t,r,b])=>r-l>4&&b-t>5);
  let at=null;
  if(box){
    const [l,t,r,b]=box;const a=(l+r)/2,v=(t+b)/2;
    if(e.contains(document.elementFromPoint(a,v)))at=[round(a),round(v)]
  }
  return {tag:e.tagName,id:e.id||undefined,label:label?.replace(/\s+/g,' ').slice(0,110),value:e.tagName==='SELECT'?e.value:undefined,href:e.href||undefined,rect:[x,y,w,h].map(round),full:x>=-.01&&r.right<=innerWidth+.01&&y>=top-.01&&r.bottom<=innerHeight+.01,at,focus:document.activeElement===e||undefined};
 }
 const q=(str)=>document.querySelector(str);
 const ret={url:location.href,scroll:[scrollX,scrollY],focus:describe(document.activeElement),viewport:[innerWidth,innerHeight],document:[document.documentElement.scrollWidth,document.documentElement.scrollHeight]};
 if(small)return ret;
 const els=Array.from(document.querySelectorAll('a,button,input,select,textarea,[role=button],[role=tab],summary,h1,h2,h3,[tabindex]')).filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden'&&(!e.closest('details:not([open])')||e.tagName==='SUMMARY'));
 const heading=els.find(e=>e.tagName==='H2');
 return {...ret,dpr:devicePixelRatio,locale:navigator.language,touch:navigator.maxTouchPoints,items:els.slice(0,39).map(describe),heading:heading?.parentElement.innerText.slice(0,500),copy:[...document.querySelectorAll('code,pre')].map(e=>e.innerText).find(t=>t.startsWith('node scripts/arena-run.mjs prepare')),runCount:q('#run-select')?.options.length,version:heading?.parentElement.parentElement.innerText.slice(0,1200),tab:els.find(e=>e.getAttribute('aria-selected')==='true')?.textContent,images:[...document.images].filter(e=>e.getClientRects().length).slice(0,4).map(e=>[e.alt,e.currentSrc,e.naturalWidth,e.naturalHeight])};
},small);
const make=async ({page:p,context:c,width:w,height:h,mobile,base,browser},prefix)=>{
 const key=prefix+'-'+w,events=[],cdp=mobile?await c.newCDPSession(p):null;
 let n=0;
 const mark=(type,data)=>{const event={i:events.length,t:Date.now(),type,...data};events.push(event);fs.appendFileSync(path+'/'+key+'.ndjson',JSON.stringify(event)+'\n');return event};
 mark('start',{base,w,h,mobile,chromium:browser.version(),input:mobile?'touchscreen.tap, touch swipe, native picker via Arrow/Enter':'keyboard'});
 p.on('pageerror',e=>mark('pageerror',{error:String(e)}));p.on('response',r=>{if(r.request().isNavigationRequest()||r.status()>=400)mark('response',{url:r.url(),status:r.status(),content:r.headers()['content-type']})});
 p.on('download',r=>mark('download',{url:r.url(),file:r.suggestedFilename()}));
 const read=async (name,delay=135)=>{
  await pause(delay);const s=await state(p);const file=key+'-'+String(++n).padStart(2,'0')+'-'+name;await shot(p,file);mark('snapshot',{name,file:file+'.png',...s});return s;
 };
 const requireGood=(x,what,extra={})=>{mark('check',{what,ok:!!x,...extra});if(!x)console.log(key,what,'FAIL',extra);};
 const guard=(x,what)=>{if(!x)throw Error(what)};
 const go=async (url=base)=>{mark('address',{url});await p.goto(url);await pause(240)};
 const reload=async()=>{mark('reload',{url:p.url()});await p.reload();await pause(240)};
 const keypress=async (keyname,t=40)=>{await p.keyboard.press(keyname);if(t)await pause(t);const s=await state(p,true);mark('key',{key:keyname,...s});return s.focus};
 const by=(s,test)=>s.items.find(e=>typeof test==='function'?test(e):e.id===test||e.label===test);
 const focus=async (test,rev=false,max=30)=>{
 const is=e=>typeof test==='function'?test(e):test===e.id||test===e.label;
 let a=(await state(p,true)).focus;
 for(let i=0;i<max&&!is(a);i++)a=await keypress(rev?'Shift+Tab':'Tab',18);
 guard(is(a),'Tab missed '+test+', last '+a.label);
 if(!a.at){await pause(200);a=(await state(p,true)).focus}
 return a;
 };
 const swipe=async dy=>{
 const a=Math.round(w*.76),b=Math.round(dy>0?h*.83:h*.27),before=(await state(p,true)).scroll;
 const dist=Math.sign(dy)*Math.min(Math.round(h*.55),Math.max(Math.abs(dy)+15,40));
 const send=(type,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:y===null?[]:[{x:a,y:Math.round(y),radiusX:3,radiusY:3,force:.6}]});
 await send('touchStart',b);for(let i=1;i<=6;i++){await send('touchMove',b-dist*(1-(1-i/6)**2));await pause(12)}
 await pause(95);await send('touchEnd',null);await pause(120);mark('swipe',{x:a,from:b,to:b-dist,before,after:(await state(p,true)).scroll});
 };
 const expose=async (test,scroll=false)=>{
 let s=await state(p),e=by(s,test);guard(e,'Missing '+test);mark('locate',{test:String(test),item:e,scroll:s.scroll});
 for(let k=0;scroll&&(!e.at||(!e.full&&e.rect[3]<h*.62));k++){
 guard(k<22,'Too many swipes '+test);
 await swipe(e.rect[1]-h*.36);s=await state(p);e=by(s,test);guard(e,'Missing '+test);
 }
 guard(e.at,'Offscreen '+test+' '+e.rect);return e;
 };
 const act=async (test,{rev=false,scroll=false,inspect,press='Enter'}={})=>{
 let a=mobile?await expose(test,scroll):await focus(test,rev);
 if(inspect)await read(inspect,60);
 if(!a.at&&!mobile){mark('hidden-focus',{target:a});await pause(190);a=(await state(p,true)).focus}
 mark('activate',{target:a,mode:mobile?'touch':press});
 if(mobile)await p.touchscreen.tap(...a.at);else await p.keyboard.press(press);
 return a;
 };
 const resource=async (test,name,opts={})=>{
 const prior=p.url(),before=events.length;
 const target=await act(test,{scroll:true,inspect:'open-'+name,...opts});await pause(240);
 const d=events.slice(before).find(e=>e.type==='download');
 if(!d&&p.url()===prior)await pause(380);
 if(p.url()!==prior)await p.waitForLoadState('domcontentloaded');
 const rsp=events.slice(before).find(e=>e.type==='response'&&e.url===target.href);
 const info=await p.evaluate(()=>({title:document.title,url:location.href,body:document.body.innerText.slice(0,700),images:Array.from(document.images).slice(0,2).map(e=>[e.naturalWidth,e.naturalHeight]),viewport:[innerWidth,innerHeight],pageWidth:document.documentElement.scrollWidth}));
 const file=key+'-'+String(++n).padStart(2,'0')+'-destination-'+name;await shot(p,file);
 mark('resource',{name,prior,expected:target.href,response:rsp,download:d,info,file:file+'.png'});
 requireGood((d?.url===target.href||p.url()===target.href)&&rsp&&rsp.status<400,'real resource '+name,{url:target.href});
 console.log(key,'open',name,info.url.split('/arena/')[1],info.title.slice(0,58),info.images.slice(0,1),d?.file||'');
 if(info.url!==prior){
 await p.goBack({waitUntil:'domcontentloaded'});await pause(310);mark('browserBack',{prior,...await state(p,true)});requireGood(p.url()===prior,'Back '+name);
 }
 return info;
 };
 const copy=async (name,task,arm)=>{
  const s=await state(p);const target=await act('copy-prepare');await pause(190);const text=await p.evaluate(()=>navigator.clipboard.readText());
  const now=await read(name+'-copied',25);mark('copy',{name,text,shown:s.copy,target,feedback:by(now,'copy-prepare')?.label});requireGood(text===s.copy&&text.includes('--task '+task+' --arm '+arm+' '),'clipboard '+name,{text,shown:s.copy});
 };
 const pick=async (id,value,name)=>{
 const s=await state(p),ctrl=by(s,id);guard(ctrl,'Missing '+id);
 const ids=await p.evaluate(id=>[...document.getElementById(id).options].map(e=>[e.value,e.textContent]),id);
 const delta=ids.findIndex(row=>row[0]===value)-ids.findIndex(row=>row[0]===ctrl.value);guard(ids.some(row=>row[0]===value),'Unknown option '+value);
 if(mobile)await act(id);else {await focus(id, id==='prepare-task'&&['prepare-arm','copy-prepare'].includes(s.focus.id)||id==='prepare-arm'&&s.focus.id==='copy-prepare');await p.keyboard.press('Alt+ArrowDown')}
 await pause(155);const opened=await p.evaluate(()=>[document.activeElement.id,document.activeElement.matches(':open')]);const file=key+'-'+String(++n).padStart(2,'0')+'-picker-'+name;await shot(p,file);
 for(let i=0;i<Math.abs(delta);i++)await p.keyboard.press(delta<0?'ArrowUp':'ArrowDown');
 await pause(100);await shot(p,file+'-chosen');await p.keyboard.press('Enter');await pause(175);
 const after=await state(p);mark('selection',{id,value,from:ctrl.value,opened,arrowDelta:delta,confirm:'Enter',after:by(after,id),url:after.url,file:file+'.png',chosen:file+'-chosen.png'});
 requireGood(by(after,id)?.value===value,'picked '+name,{opened,result:by(after,id)?.label});
 };
 const finish=async()=>{const failed=events.filter(e=>e.type==='check'&&!e.ok);console.log(key,'events',events.length,'failed',failed.length);mark('done',{failed:failed.length});await c.close()};
 return {p,c,w,h,base,mobile,mark,go,reload,act,read,focus,copy,pick,resource,swipe,by,keypress,requireGood,guard,finish,events};
};
module.exports={make,state};
