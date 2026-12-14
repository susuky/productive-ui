const {run,write,path,fs,aliases,sizes,sleep}=require('./desk.cjs'),ui=require('./actions.cjs');
const {original,trigger,action}=ui;
const source=require(original),note='Après la porte, wait.\n再等兩拍。';
const labelOf=c=>c.department+' '+c.number;
const label=n=>labelOf(source.cues[n-1]);
const dialog=s=>s.p.getByRole('dialog').last();
const field=(s,name)=>dialog(s).getByRole('textbox',{name,exact:true});
const sheet=s=>s.p.getByRole('region',{name:'Cue sheet',exact:true});
function button(s,n){
 const name=({Y27:'Edit and move ',Y36:'Edit ',Y24:'Edit ',Y21:'Edit '})[s.id]+label(n)+(s.id==='Y21'?', '+source.cues[n-1].id:'');
 return sheet(s).getByRole('button',{name,exact:true})
}
async function inspect(s,n){
 await s.click(button(s,n),'sheet → edit '+label(n));
 const d=dialog(s),desc=await d.innerText();
 return {id:desc.match(/C-\d{3}/)?.[0]||null,title:await d.getByRole('heading').first().innerText(),trigger:await field(s,'Trigger').inputValue(),action:await field(s,'Action').inputValue(),note:await field(s,'Note').inputValue()}
}
async function filter(s){
 const f=s.p.getByRole('searchbox');await s.input(f,'rail','Search cues');await sleep(230);
 return filtered(s)
}
async function filtered(s){
 const r=sheet(s);return {query:await s.p.getByRole('searchbox').inputValue(),matchedEditors:await r.getByRole('button',{name:/^Edit /}).count(),visible:(await r.innerText()).slice(0,440)}
}
async function clear(s){await s.click(s.p.getByRole('searchbox'),'Search cues');await s.key('ControlOrMeta+a');await s.key('Backspace');await sleep(230)}
const txt=async s=>(await s.p.getByRole('region',{name:/^Call(ing)? desk$/}).innerText()).slice(0,700);
async function review(make,alias,size,env){
 const ops=ui[alias],dir=path.join(process.env.REVIEW_ROOT||'core',alias,size.join('x'));
 fs.mkdirSync(dir,{recursive:true});
 const startTime=new Date().toISOString(),contexts=[],all=[],records=[];
 let s,now,last=0,crash;
 const logs=()=>contexts.flatMap(c=>c.log);
 const record=()=>write(dir+'/journey.json',{alias,startTime,recorded:new Date().toISOString(),configuredViewport:size,records,actions:logs(),contexts:contexts.map(x=>({role:x.session,blocked:x.blocked,errors:x.errors})),crash});
 const begin=async number=>{
  if(now){now.end=logs().length;record()}
  now={id:'CQ'+String(number).padStart(2,'0'),begin:logs().length,files:[],marks:[]};
  records.push(now);last=number;
 };
 const newContext=async (role,filename)=>{
  s=await make(alias,size,dir,role);contexts.push(s);listen();now[role+'Viewport']=await s.obs();
  await ops.load(s,filename);await sleep(170);
 };
 const listen=()=>s.p.on('dialog',async d=>{s.log.push(['dialog',d.message(),'accept']);await d.accept()});
 const shot=async name=>{await s.shot(name);now.files.push(name+'.png')};
 const reopen=async()=>{await sleep(490);s.log.push(['close tab',s.session]);await s.p.close();await s.open();listen();await sleep(270)};
 async function exportNative(name){
  const f=await ops.download(s,name);now.files.push(name);
  return f
 }
 async function mark(key,screen=false){
  const o={key,...await s.obs(),visible:await txt(s)};now.marks.push(o);
  if(screen)await shot(key);
  const file=await exportNative(key+'.json');
  try{
   const data=JSON.parse(fs.readFileSync(file,'utf8').replace(/^\uFEFF/,''));
   o.next=data.nextCueId;o.called=data.calledCueIds;o.count=data.cues.length;
  }catch(e){o.parseError=e.message}
  return file
 }
 async function phone(){
  await begin(size[0]===390?11:12);
  await newContext('sender',original);now.start=await txt(s);now.startActions=logs().length;
  await ops.go(s);now.first=await txt(s);await ops.go(s);now.second=await txt(s);
  await ops.undo(s);now.undo=await txt(s);
  await ops.sheet(s);await s.click(button(s,6),'sheet → edit LX 3');
  const triggerField=field(s,'Trigger');
  await s.input(triggerField,trigger,'Trigger');
  now.trigger=await triggerField.inputValue();now.tapTargets=await dialog(s).getByRole('button',{name:/^Save/}).first().boundingBox();
  await shot('phone-edit');await s.click(/^Save( changes)?$/);
  await ops.pick(s,label(6));now.beforeCall=await txt(s);now.goBox=await s.b(/^GO\b/).first().boundingBox();await shot('phone-picked');
  await ops.go(s);const transfer=await mark('phone-transfer');
  const at=logs().length;await newContext('receiver',transfer);now.received=await txt(s);await ops.go(s);now.workflowEnd=logs().length;now.receiverActions=now.workflowEnd-at;
  await sleep(3100);await mark('phone-continued',true);
 }
 async function desktop(){
  await begin(1);await newContext('sender',original);now.initial=await txt(s);
  now.sheetText=await sheet(s).innerText();now.editors=[];
  const selectors=sheet(s).getByRole('button',{name:/^Edit /});now.editCount=await selectors.count();
  now.editorLabels=await selectors.evaluateAll(xs=>xs.map(e=>e.getAttribute('aria-label')||e.title||e.innerText));
  for(let n=1;n<=24;n++){
   const details=await inspect(s,n);now.editors.push(details);if(n===18)await shot('sheet-decimal');
   await s.click('Cancel')
  }
  await mark('S0');
  await begin(2);await ops.go(s);now.first=await txt(s);await ops.go(s);await mark('S2');
  await ops.undo(s);await mark('undo-2',true);await ops.go(s);await mark('S2-recalled');
  await begin(3);now.filter=await filter(s);await shot('filter-rail');now.match=await inspect(s,16);await s.click('Cancel');
  await clear(s);now.cleared=await filtered(s);await mark('S2-cleared');
  await begin(4);await ops.edit(s,label(6),{Trigger:trigger,Action:action,Note:note});now.corrected=await inspect(s,6);
  await shot('corrected');await s.click('Cancel');await mark('edited');
  await begin(5);await ops.edit(s,label(8),{},6);await mark('moved',true);
  await begin(6);await ops.pick(s,label(6));await sleep(3100);await mark('selected',true);await ops.go(s);await mark('H');
  await begin(7);await reopen();await mark('reopened');await ops.undo(s);await mark('undo-H',true);await ops.go(s);await mark('H-recalled');
  await begin(8);now.filter=await filter(s);await sleep(330);const transfer=await mark('transfer',true);
  await begin(9);now.filter=await filtered(s);if(!now.filter.query){now.reapplied=await filter(s)}await exportNative('ordered.csv');
  await begin(10);await newContext('receiver',transfer);await mark('received');
  await ops.undo(s);await mark('undo-received');
  const go=s.b(/^GO\b/).first();
  now.shortcut={visible:await go.innerText(),title:await go.getAttribute('title'),ariaKey:await go.getAttribute('aria-keyshortcuts')};
  await s.key('g');await sleep(200);now.firstKey=await txt(s);await s.key('g');await sleep(200);
  await mark('keyboard',true);
  now.beforeNote=await inspect(s,9);
  const nf=field(s,'Note'),focus=async()=>nf.evaluate(e=>({focused:document.activeElement===e,text:e.value,at:e.selectionStart}));
  await s.click(nf,'Note');await s.key('ControlOrMeta+End');now.preSpace=await focus();await s.key('Space');now.postSpace=await focus();await s.key('g');now.postShortcut=await focus();
  await shot('note-keyboard');await s.click(/^Save( changes)?$/);
  await mark('saved');await reopen();await mark('continued',true);
  now.reopenedNote=await inspect(s,9);await s.click('Cancel');
 }
 try{if(size[0]===1440)await desktop();else await phone();}
 catch(e){
   crash={at:last,error:e.message.replace(/\x1b\[[0-9;]+m/g,'').slice(0,900),stack:e.stack.split('\n').slice(-4),visible:(await s?.body())?.slice(0,720)};
   console.log(alias,size[0],crash);
   if(s&&!s.p.isClosed()){await shot('first-interruption');const aria=await s.p.locator('body').ariaSnapshot();console.log(aria.slice(0,700),aria.slice(-780));fs.writeFileSync(dir+'/interruption.txt',aria)}
 }finally{if(now)now.end=logs().length;record();for(const x of contexts)await x.ctx.close()}
 console.log(alias,size[0],records.map(r=>r.id).join(' '),logs().length,crash?'stopped':'completed',records.at(-1)?.marks.at(-1)?.next);
}
run(async({make,env})=>{
 const main=process.env.REVIEW_ROOT||'core';fs.mkdirSync(main,{recursive:true});write(main+'/environment.json',env);
 for(const id of process.argv[2]?[process.argv[2]]:aliases){
  for(const size of sizes.filter(a=>!process.argv[3]||a[0]==process.argv[3]))await review(make,id,size,env);
 }
})

