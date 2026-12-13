const {fs,path,base,open,launch,codes}=require('./tools.cjs');
const root=path.join(__dirname,process.argv[2]||'continuity-'+Date.now()),source=process.argv[3]||'trial1';
async function check(br,a,mode){
 const dir=path.join(root,a,mode);fs.mkdirSync(dir,{recursive:true});
 const started=await open(br,a,1440,900);const {ctx,load,errors}=started;let p=started.p;
 const events=[],states={};const wait=t=>p.waitForTimeout(t);
 const act=k=>'[data-act="'+k+'"]', loc=s=>typeof s==='string'?p.locator(s):s;
 const click=async s=>{events.push(['click',loc(s).toString()]);await loc(s).click();await wait(90)};
 const key=async k=>{events.push(['key',k]);await p.keyboard.press(k)};
 const type=async(s,v)=>{events.push(['fill',loc(s).toString(),v]);await loc(s).fill(String(v))};
 const choose=async(s,v)=>{events.push(['select',s,v]);await loc(s).selectOption(v)};
 const snap=async name=>{
   await wait(250);
   await p.screenshot({path:path.join(dir,name+'.png')});
   const s=await p.evaluate(()=>({text:document.body.innerText,fields:[...document.querySelectorAll('input,select')].filter(x=>x.offsetWidth).map(x=>[x.id||x.getAttribute('aria-label')||x.name,x.value]),buttons:[...document.querySelectorAll('button')].filter(x=>x.offsetWidth).map(x=>[x.id||x.getAttribute('aria-label')||x.innerText,x.disabled]),zone:Intl.DateTimeFormat().resolvedOptions().timeZone}));
   states[name]=s;const t=s.text.replace(/\s+/g,' ');console.log(a,mode,name,t.slice(t.indexOf('Minimum'),t.indexOf('Minimum')+46),s.buttons.filter(x=>/undo/i.test(x[0])))
 };
 const run=require('./'+a+'.cjs')({p,one:loc,keys:false,mobile:false,click,key,type,choose,btn:started.btn,snap,wait});
 const undo=a==='Z01'||a==='Z03'?'#undo':a==='Z31'?'.history [data-act=undo]':'.undo [data-act=undo]';
 const redo=undo.replace('undo','redo');
 async function actUndo(){await click(undo);await snap('undo');await click(redo);await snap('redo')}
 async function versions(){
   await click(act('compare'));await choose(a==='Z31'?'#reference':'#ref','Original');await snap('baseline');await click(a==='Z31'?act('use-ref'):'#restoreA');await snap('restored');await click(undo);await snap('back-to-revised')
 }
 try{
  if(mode==='local'){
    await run.save('Workshop sample');events.push(['load','assembly.json']);await load(path.join(base,'judging','clearance','assembly.json'));
    await run.save('Original');await run.nominal('190','edit');await run.save('Revised');await snap('before-close');
    const url=p.url();await p.close();p=await ctx.newPage();p.setDefaultTimeout(2300);p.on('pageerror',e=>errors.push(String(e)));
    events.push(['reopen',a]);await p.goto(url);await snap('reopened');
    if(await loc(undo).isEnabled())await actUndo();else await versions();
    await click(a==='Z01'?'#files':a==='Z03'?'#projects':act('open'));await snap('other-work');
    const target=a==='Z31'?/Workshop sample/:/Rotor cover/;
    await click(p.locator('dialog button').filter({hasText:target}).first());await snap('sample');
    await click(a==='Z01'||a==='Z03'?'#compare':act('compare'));await snap('sample-versions')
  }else{
    const trace=JSON.parse(fs.readFileSync(path.join(__dirname,source,a,'1440/C06/trace.json')));
    const rec=trace.downloads.find(x=>x.kind===mode&&x.label==='send');events.push(['load',rec.file]);await load(path.join(__dirname,rec.file));await snap('received');
    if(await loc(undo).isEnabled())await actUndo();else if(mode==='archive')await versions()
  }
 }catch(e){errors.push(e.stack);console.log(e.message.slice(0,320));await snap('problem').catch(()=>{})}
 finally{fs.writeFileSync(path.join(dir,'trace.json'),JSON.stringify({a,mode,events,states,errors},null,2));await ctx.close()}
}
(async()=>{const br=await launch();try{
for(const a of codes)for(const mode of (['Z01','Z26'].includes(a)?['local','json','archive']:['local','json']))await check(br,a,mode)
}finally{await br.close()}})()

