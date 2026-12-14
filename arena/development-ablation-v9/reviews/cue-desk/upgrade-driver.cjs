const {fs,path,base,home,file,now,save,C,run}=require('./upgrade-server.cjs')
const source=path.join(base,'show.json'),read=p=>JSON.parse(fs.readFileSync(p)),H=read('judging/expected-H.json'),edit=H.cues.find(c=>c.id=='C-006')
async function work(start,version,id,w,which,fn){
 const key=which+'/'+id+'-'+w,m=w<1000,h=C.viewports.find(v=>v.width===w).height
 const name=key+'/record.json';if(fs.existsSync(file(name))&&read(file(name)).completed){console.log('already observed',key);return}
 fs.mkdirSync(file(key),{recursive:true});let events=[],photos=[],dls=[],env=[],actions=[],phase='setup',p,cdp,startedAt=now(),completed=false
 const focus=()=>p.evaluate(()=>{let a=document.activeElement,r=a.getBoundingClientRect(),s=document.querySelector('#rows');return {target:a.id||a.dataset.file||a.getAttribute('aria-label')||a.title||a.tagName,text: ['BODY','HTML'].includes(a.tagName)?'':(a.tagName=='TEXTAREA'||a.tagName=='INPUT'||a.tagName=='SELECT'?a.value:a.innerText).slice(0,100),box:a.tagName=='BODY'?null:[r.x,r.y,r.width,r.height].map(Math.round),scroll:[window.scrollY,...['caller','callContent','liveCue','following','rows'].map(k=>document.getElementById(k)?.scrollTop??null),document.querySelector('#editor .fields')?.scrollTop??null]}})
 const log=async (method,value,extra={})=>{actions.push({n:actions.length+1,at:now(),phase,method,value,...extra,after:await focus()})}
 const before=async()=>{await p.waitForTimeout(280);env.push(await p.evaluate(()=>({css:[innerWidth,innerHeight],scale:visualViewport.scale,locale:navigator.language,touch:navigator.maxTouchPoints,dpr:devicePixelRatio,origin:location.origin})))}
 const fresh=async()=>{if(p)await p.context().close();p=await start("original",w,events);cdp=m?await p.context().newCDPSession(p):null;await before()}
 const reopen=async()=>{let url=p.url(),ctx=p.context();await p.close();p=await ctx.newPage();p.setDefaultTimeout(3500);p.on('pageerror',err=>events.push({at:now(),error:String(err)}));await p.goto(url);await before();await log('tab','close, reopen same origin')}
 const step=v=>{phase=v}
 const L=s=>p.locator(s)
 const shot=async label=>{await p.waitForTimeout(180);let png=key+'/'+label+'.png';await p.screenshot({path:file(png)});let ui=await p.evaluate(()=>{const q=s=>document.querySelector(s),text=s=>q(s)?.innerText,vis=n=>!!n?.getClientRects().length,geo=n=>{let r=n.getBoundingClientRect();return [r.x,r.y,r.width,r.height].map(Math.round)}
 const parts=['#liveCue','.current .cueName','.current .id','.trigger','.action','.note','#following','.preview','#undo','#go','#switch','#sheetUndo','#locateNext','#rows','#editor[open]','#editor[open] textarea','#position'].flatMap(s=>Array.from(document.querySelectorAll(s)).filter(vis).map(n=>({s,box:geo(n),value:n.value??n.innerText})))
 const rows=Array.from(document.querySelectorAll('#rows article')).filter(vis).map(n=>({label:n.getAttribute('aria-label'),text:n.innerText,called:!!n.querySelector('.done'),next:!!n.querySelector('.nextTag'),box:geo(n)}))
 return {parts,rows,count:vis(q('#count'))?text('#count'):null,whole_width:document.documentElement.scrollWidth,filter:vis(q('#dept'))?[q('#dept').value,q('#query').value]:null,dialog:document.querySelector('dialog[open]')?.innerText?.slice(0,190)}})
 photos.push({at:now(),phase,label,png,action:actions.length,focus:await focus(),ui});return ui}
 const press=async k=>{await p.keyboard.press(k);await log('key',k)}
 const insert=async s=>{await p.keyboard.insertText(s);await log('text',s)}
 const focused=async s=>p.evaluate(s=>document.activeElement.matches(s),s)
 const tab=async(s,rev=false)=>{for(let n=0;n<64;n++){if(await focused(s))return;await press(rev?'Shift+Tab':'Tab')}throw Error('tab target '+s)}
 const swipe=async(x,y,to)=>{const send=(type,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});await send('touchStart',y);for(let i=1;i<=9;i++){await send('touchMove',Math.round(y+(to-y)*i/9));await p.waitForTimeout(18)}await p.waitForTimeout(90);await send('touchEnd');await p.waitForTimeout(250);await log('swipe',[x,y,x,to])}
 const tap=async s=>{let t=L(s);await t.waitFor({state:'visible'});let r=await t.boundingBox();let x=Math.round(r.x+r.width/2),y=Math.round(r.y+r.height/2)
 let hit=await t.evaluate((n,[x,y])=>{const e=document.elementFromPoint(x,y);return !!e&&n.contains(e)},[x,y])
 if(!hit)throw Error('need human scroll to '+s+' '+JSON.stringify({x,y}));await p.touchscreen.tap(x,y);await p.waitForTimeout(90);await log('touch',s,{x,y})}
 const activate=async(s,rev=false)=>{if(m)return tap(s);await tab(s,rev);await press('Enter')}
 const open=async(input=source)=>{await fresh();if(m)await tap('#filesButton');const trigger=m?'#filesDialog [data-file="open"]':'.desktop [data-file="open"]'
 if(!m)await tab(trigger);let [ch]=await Promise.all([p.waitForEvent('filechooser',{timeout:10000}),p.waitForTimeout(150).then(()=>m?tap(trigger):press('Enter'))]);await ch.setFiles(input);await p.waitForTimeout(320);await log('file',path.relative(home,input))}
 const download=async(label,type='json',reverse=true)=>{if(m)await tap('#filesButton');let s=(m?'#filesDialog ':'.desktop ')+'[data-file="'+type+'"]';if(!m)await tab(s,reverse)
 let [dl]=await Promise.all([p.waitForEvent('download'),m?tap(s):press('Enter')]);let out=key+'/'+label+'.'+type;await dl.saveAs(file(out));dls.push({phase,at:now(),filename:dl.suggestedFilename(),out,action:actions.length});return file(out)}
 const go=()=>m?tap('#go'):press('g')
 const undo=async(rev=true)=>activate('#undo',rev)
 const type=async(s,str)=>{if(m)await tap(s);else await tab(s);if(!await focused(s))throw Error('text focus '+s);await press('Control+a');await insert(str)}
 const editFields=async(all=true)=>{await type('#trigger',edit.trigger);if(all){await type('#action',edit.action);await type('#note',edit.note)}}
 const commit=async()=>{await activate('#editor [type=submit]');await p.waitForTimeout(100)}
 const check=async(value,desc)=>{if(!value){await shot('unexpected-'+photos.length);events.push({at:now(),unexpected:desc,phase})}}
 const info=()=>({id,w,h,m,startedAt,finishedAt:now(),version,completed,env,events,actions,photos,dls})
 try{await fn({id,w,h,m,key,L,log,focus,aria:()=>p.locator("body").ariaSnapshot(),fresh,open,reopen,step,shot,press,insert,tab,focused,activate,swipe,tap,download,go,undo,type,editFields,commit,check,actions,photos,events,edit,source});completed=true}
 catch(e){events.push({at:now(),error:String(e),phase,trace:e.stack});if(p&&!p.isClosed())await shot('first-stop');console.log('STOP',key,phase,String(e),actions.at(-1))}
 finally{if(p)await p.context().close();let result=info();save(name,result);if(!completed){let sub='attempt-'+Date.now();fs.cpSync(file(key),file(which+'/'+sub+'-'+id+'-'+w),{recursive:true})}
 console.log(key,completed,actions.length,photos.length,dls.length,events.filter(e=>e.error||e.deny||e.unexpected))}
}
module.exports={work,run,file,now,save,fs,path,read,edit,H}
