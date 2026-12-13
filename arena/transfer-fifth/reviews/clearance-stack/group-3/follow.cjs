const {base,fs,path,codes,dims,launch}=require('./tools.cjs');
const {pathToFileURL}=require('node:url');
const [a,run,...filter]=process.argv.slice(2);
if(!codes.includes(a))throw Error('Use Z01, Z31, Z03, Z26');
const root=path.join(__dirname,run||'replay-'+Date.now(),a);
const app=pathToFileURL(path.join(base,a,'index.html')).href;
const input=n=>path.join(base,'judging','clearance',n+'.json');
const adapter=require('./'+a+'.cjs');
const wait=t=>new Promise(r=>setTimeout(r,t));
async function flow(browser,w,h,test){
 const mobile=w!==1440,keys=!mobile&&test==='C12',dir=path.join(root,''+w,test);fs.mkdirSync(dir,{recursive:true});
 let c,p,b,phase='startup',step='startup';
 const trace={alias:a,started:new Date().toISOString(),viewport:[w,h],mobile,keys,test,events:[],downloads:[],errors:[],issues:[],states:{}};
 const dump=()=>fs.writeFileSync(path.join(dir,'trace.json'),JSON.stringify(trace,null,2));
 function note(action,details){trace.events.push({phase,step,action,details})}
 const one=s=>typeof s==='string'?p.locator(s):s;
 const btn=(name,root=p)=>root.getByRole('button',{name,exact:typeof name==='string'});
 const text=(name,root=p)=>root.getByText(name,{exact:typeof name==='string'});
 const key=async k=>{note('key',k);await p.keyboard.press(k)};
 async function reach(loc){
  await loc.waitFor({state:'visible'});
  const info=()=>loc.evaluate(t=>{const controls=[...document.querySelectorAll('button:not([disabled]),select:not([disabled]),input:not([disabled]),textarea,a[href],[tabindex="0"]')].filter(e=>e.offsetWidth&&e.tabIndex>=0);return [controls.indexOf(document.activeElement),controls.indexOf(t),document.activeElement===t]});
  const [from,to,at]=await info();if(at)return;
  const k=from>to&&to>=0?'Shift+Tab':'Tab',visited=[];
  for(let i=0;i<105;i++){
   await p.keyboard.press(k);
   const [x,y,done]=await info();visited.push(x);
   if(done){note('navigate',{k,count:i+1,visited});return}
   if(i>6&&x>=0&&visited.filter(v=>v===x).length>2)break
  }
  note('tab-unreached',visited);throw Error('Unable to reach by keyboard '+loc)
 }
 async function click(s){
  const loc=one(s);note(keys?'keyboard activate':mobile?'tap':'click',loc.toString());
  if(keys){await reach(loc);await key('Enter')}
  else if(mobile)await loc.tap();
  else await loc.click();
  await wait(55)
 }
 async function type(s,value){
  const loc=one(s);note('edit',[loc.toString(),value]);
  if(keys)await reach(loc);else await click(loc);
  if(mobile)await loc.fill(String(value));
  else {await key('Control+a');await p.keyboard.insertText(String(value))}
  await wait(60)
 }
 async function choose(s,opt){
  const loc=one(s);note('select',[loc.toString(),opt]);
  if(keys){
   await reach(loc);
   const idx=await loc.evaluate((el,v)=>[...el.options].findIndex(o=>o.value===v||o.label===v),opt);
   if(idx<0)throw Error('missing option '+opt);
   await key('Home');for(let i=0;i<idx;i++)await key('ArrowDown');await key('Enter')
  }else{if(mobile){await loc.tap();await wait(50)}await loc.selectOption(opt);if(mobile&&await p.locator('dialog h2').isVisible())await click('dialog h2')}
  await wait(90)
 }
 async function snap(id,delay=125){
  await wait(delay);
  const data=await p.evaluate(()=>{
    const vis=e=>e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden';
    const desc=e=>[e.id,e.getAttribute('aria-label'),e.getAttribute('data-part'),e.name,e.value,e.tagName];
    const rect=e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height].map(Math.round)};
    const f=document.activeElement;
    return {title:document.title,viewport:[innerWidth,innerHeight],width:document.documentElement.scrollWidth,scroll:[scrollX,scrollY],text:document.body.innerText,focus:desc(f),focusRect:rect(f),fields:[...document.querySelectorAll('input,textarea,select')].filter(vis).map(e=>[...desc(e),rect(e),e.tagName==='SELECT'?[...e.options].map(o=>[o.value,o.label,o.selected]):null]),controls:[...document.querySelectorAll('button,summary,[role=button]')].filter(vis).map(e=>[e.id,e.getAttribute('aria-label')||e.innerText,e.disabled,e.getAttribute('aria-pressed'),rect(e)])}
  });
  await p.screenshot({path:path.join(dir,id+'.png')});trace.states[id]={...data,phase,step,event:trace.events.length};note('screenshot',id);dump();return data
 }
 function issue(e){trace.issues.push({phase,step,error:e.stack||String(e)});console.log(a,w,test,phase,step,String(e.message).slice(0,440));dump()}
 async function start(label,newContext=true){
  phase=label;
  if(newContext){
   if(c)await c.close();
   c=await browser.newContext({acceptDownloads:true,locale:'en-US',timezoneId:'Asia/Taipei',viewport:{width:w,height:h},hasTouch:mobile,isMobile:mobile,deviceScaleFactor:1,offline:true})
  }else await p.close();
  p=await c.newPage();p.setDefaultTimeout(2200);
  p.on('pageerror',e=>trace.errors.push([phase,'pageerror',String(e)]));p.on('console',msg=>{if(msg.type()==='error')trace.errors.push([phase,'console',msg.text()])});
  p.on('dialog',async dlg=>{note('confirm',dlg.message());await dlg.accept()});
  note(newContext?'new context':'close page, reopen same context',a+'/index.html');await p.goto(app);await wait(90);
  b=adapter({p,w,h,mobile,keys,one,btn,text,note,click,key,type,choose,snap,wait,issue});
 }
 async function load(src){
  const file=src.endsWith('.json')?src:input(src);note('open file',path.relative(base,file));
  if(a==='Z01')await click('#files');
  const imp=btn(a==='Z01'?'Import JSON':'Import');
  if(a==='Z03'){await click(imp);const f=p.locator('input[type=file]:visible');if(keys){await reach(f);const [ch]=await Promise.all([p.waitForEvent('filechooser'),key('Space')]);await ch.setFiles(file)}else await f.setInputFiles(file)}
  else {const [ch]=await Promise.all([p.waitForEvent('filechooser'),click(imp)]);await ch.setFiles(file)}
  await wait(320)
 }
 async function download(kind,label){
  await b.exportOpen();await snap(label+'-'+kind+'-menu',60);
  const [d]=await Promise.all([p.waitForEvent('download',{timeout:4000}),b.exportPick(kind)]);
  const name=label+'-'+kind+'-'+d.suggestedFilename(),file=path.join(dir,name);await d.saveAs(file);
  trace.downloads.push({phase,step,label,kind,file:path.relative(__dirname,file),suggested:d.suggestedFilename()});note('download',name);dump();await b.exportDone?.();return file;
 }
 async function stage(s,fn){
  step=s;
  try{await fn();return true}catch(e){issue(e);await snap('problem-'+s).catch(()=>{});return false}
 }
 async function begin(name='assembly'){await start(test);await load(name);await snap('original')}
 const rev=async()=>{
  await begin();
  if(test==='C12')await b.identify();
  await b.save('Original');await snap('original-saved');
  await b.nominal('190','cancel-pending',true);await snap('cancelled');
  await b.nominal('190','pending');await snap('changed');
  await b.compare('compare');await b.undo();await snap('undone');
  await b.nominal('190','redone-pending');await b.save('Revised');await snap('saved');await b.compare('saved-compare',true)
 };
 try{
  if(test==='C01')await stage('entry',async()=>{
    await start('blank');await snap('entry');await b.create();await snap('blank');
    await b.add('Pilot bore','mm',1,10,0,'0.003',1);await snap('pilot');
    await b.add('Shoulder','µm',-1,10000,-6,0,2);await snap('touch')
  });
  if(test==='C02')await stage('read',async()=>{await begin();await b.gapUnit('µm');await snap('microns');await b.gapUnit('mm');await snap('mm')});
  if(test==='C03'){
    await stage('direction',async()=>{await begin();await b.reverse();await snap('reversed');await b.undo();await snap('undone')});
    await stage('offset',async()=>{await start('offset');await load('offset');await snap('offset')})
  }
  if(test==='C04')await stage('range',async()=>{await begin();await b.rank?.(true);await snap('rank');await b.tighten();await snap('tightened');await b.rank?.(false);await snap('reranked')});
  if(test==='C05')await stage('units',async()=>{await begin();await b.switchUnit('mm');await snap('mm');await b.switchUnit('µm');await snap('microns')});
  if(test==='C07')await stage('trial',async()=>{await begin();await b.add('Trial spacer','µm',1,60,-3,4,6);await snap('added');await b.remove(6);await snap('trial-removed');await b.remove(4);await snap('washer-removed');await b.undo();await snap('undone')});
  if(test==='C08'){
    await stage('import-invalid',async()=>{await begin();await load('invalid');await snap('invalid-file');await b.afterError();await snap('after-import')});
    await stage('manual-invalid',async()=>{await b.invalid();await snap('repaired')})
  }
  if(test==='C06'||test==='C12')await stage('revise',rev);
  if(test==='C06'&&trace.states.saved){
   await stage('C09',async()=>{await start('reopened',false);await snap('reopened');await b.compare('reopened-compare',true)});
   let editable,backup;
   await stage('C10',async()=>{await download('csv','send')});
   await stage('C11-json',async()=>{editable=await download('json','send')});
   if(b.archive)await stage('C11-archive',async()=>{backup=await download('archive','send')});
   async function receive(file,label){
    await start(label);await snap(label+'-clean');await load(file);await snap(label+'-received');
    await b.receiverVersions(label);
    await b.nominal('255',label+'-pending');await snap(label+'-changed');
    await b.save('Receiver trial');await snap(label+'-trial-saved');await b.undo();await snap(label+'-undone');
    await b.save('Receiver restored');await snap(label+'-saved');
    await start(label+'-reopen',false);await snap(label+'-reopened');await download('json',label);await download('csv',label);
    if(label==='backup')await download('archive',label)
   }
   if(editable)await stage('C11-receive',()=>receive(editable,'receive'));
   if(backup)await stage('C11-backup',()=>receive(backup,'backup'))
  }
 }finally{if(c)await c.close();trace.finished=new Date().toISOString();dump();console.log(a,w,test,Object.keys(trace.states).length,'states',trace.downloads.length,'downloads',trace.issues.length,'issues',trace.errors.length,'errors')}
}
(async()=>{const browser=await launch();try{
for(const [w,h] of dims)for(const t of (w===1440?['C01','C02','C03','C04','C05','C06','C07','C08','C12']:['C12'])){
 if(filter.length&&!filter.includes(t)&&!filter.includes(t+'-'+w))continue;
 await flow(browser,w,h,t)
}
}finally{await browser.close()}})()

