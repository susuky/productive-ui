const {main,pause,shot,save,path}=require('./base.cjs'),{make,state}=require('./ui.cjs'),fs=require('node:fs');
const [prefix,width,...cases]=process.argv.slice(2),w=Number(width);
const testRun=async (u,name,task,arm)=>{
 const {by,read,requireGood:ok}=u;
 const s=await read(name);
 const ctrl=['Run a comparison','Task brief','Full protocol','prepare-task','prepare-arm','copy-prepare'].map(t=>by(s,t));
 ok(ctrl.every(e=>e?.full&&e?.at),'Run readable '+name,{controls:ctrl.map(e=>[e?.label,e?.rect,e?.at])});
 ok(by(s,'prepare-task')?.value===task&&by(s,'prepare-arm')?.value===arm,'Run values '+name,{selected:ctrl.slice(3,5).map(e=>e?.value)});
 ok(by(s,'Task brief')?.href.endsWith('/task-'+task+'.html')&&by(s,'Full protocol')?.href.endsWith('/arena/protocol.md'),'Run links '+name);
 ok(s.focus.id==='prepare-task','Run focus '+name,{focus:s.focus.id});return s;
};
const result=async (u,name,id,label,version)=>{
 const s=await u.read(name,270),e=u.by(s,'run-select');
 u.requireGood(e?.label?.startsWith(id+' ·')&&s.heading.includes(label)&&s.heading.includes(version)&&s.heading.includes(id),'Result '+name,{heading:s.heading});
 u.requireGood(e?.full&&e.at&&u.by(s,e=>e.label?.startsWith('Open preview:'))?.at,'Result controls '+name,{selected:e});return s;
};
const docs=async (u,name)=>{
 if(!u.mobile){
 const check=async (key,label)=>{const f=await u.keypress(key,80);u.requireGood((f.id===label||f.label===label)&&f.at&&f.full,'Focus '+key+' '+label+' '+name,{f});await u.read(name+'-focus-'+label.replaceAll(' ','-'),25)};
 await check('Shift+Tab','Full protocol');await check('Shift+Tab','Task brief');await check('Tab','Full protocol');await check('Tab','prepare-task');await check('Tab','prepare-arm');await check('Shift+Tab','prepare-task');
 }
 await u.resource('Task brief',name+'-brief',{rev:true});
 const s=await state(u.p,true);
 await u.resource('Full protocol',name+'-protocol',{rev:s.focus.id==='prepare-task'||s.focus.id==='prepare-arm'});
};
const out=async (u,key)=>{await u.act('runs-tab',{rev:true});return await u.read(key,245)};
const runAgain=async u=>await u.act('conditions-tab',{rev:true});
const data={
 'seventh-h32':['seventh-sound-regions','Recording regions','Productive UI · candidate','h32','seventh'],
 'seventh-h03':['seventh-image-compare','miniPaint comparison','Productive UI · candidate','h03','seventh'],
 'fifth-f03':['svg-palettes','SVG Palettes','Productive UI · candidate','f03','fifth'],
 'queue-no-skill-1':['queue','Queue repair','No skill','queue-no-skill-1','queue']
};
async function exploreDeep(u,id){
 const [task,label,version,slug,study]=data[id];
 await u.go(u.base+'?view=results&run='+id);
 const s=await result(u,'start',id,label,version);
 await u.reload();await result(u,'reloaded',id,label,version);
 await u.resource(e=>e.label?.startsWith('Open preview:'),'preview');
 if(id==='fifth-f03')await u.resource('Open corrected preview','corrected');
 for(const code of ['1440x900','390x640']){
 const suffix=study==='queue'?(code==='1440x900'?'desktop.png':'mobile.png'):code+'-initial.webp';
 const img=await u.resource(e=>e.href?.endsWith('/'+slug+'-'+suffix),'image-'+code);
 u.requireGood(img.images[0]?.join('x')===code,'Image size '+code,{image:img.images[0]});
 }
 await u.act('Checks and failures',{scroll:true,inspect:'checks-before'});await u.read('checks-after');
 await u.act('Checks and failures',{scroll:true});await u.read('checks-closed');
 const raw=await u.resource('Raw observations','report');
 u.requireGood(raw.body.includes(id),'Report ID',{head:raw.body.slice(0,180)});
 if(study!=='queue'){
 for(const [label,code] of [['Desktop after action','1440x900'],['Phone after action','390x640'],['320 × 480','320x480'],[e=>e.label?.startsWith('Short phone'),'320x480']]){
 const img=await u.resource(label,'image-'+code+'-'+(label==='320 × 480'?'initial':'active'));
 u.requireGood(img.images[0]?.join('x')===code,'Image size '+code,{image:img.images[0]});
 }
 const report=await u.resource(e=>e.href?.endsWith('/transfer-'+study+'-study.html'),'study');
 u.requireGood(!!report.body&&report.url.includes(study+'-study'),'Study '+study);
 }
 await runAgain(u);
 const arm=study==='queue'?'no-skill':'productive-ui';
 await testRun(u,'from-result',task,arm);
 await u.copy('return',task,arm);
 await runAgain(u);await testRun(u,'before-docs',task,arm);
 await docs(u,'return');
 await u.reload();const r=await u.read('run-reload');
 u.requireGood(u.by(r,'prepare-task')?.value===task&&u.by(r,'prepare-arm')?.value===arm,'Run reload preserved');
 await u.act('runs-tab',{rev:r.focus.id==='prepare-task'||r.focus.id==='prepare-arm'});
 await result(u,'roundtrip',id,label,version);
}
async function defaults(u,{setup,chromium}){
 await u.go();await u.read('home');
 await u.act('conditions-tab');
 await testRun(u,'first-run','queue','no-skill');
 await u.act('runs-tab',{rev:true});
 let s=await result(u,'first-result','queue-no-skill-1','Queue repair','No skill');
 const url=s.url;
 await u.reload();s=await result(u,'reload-result','queue-no-skill-1','Queue repair','No skill');u.requireGood(s.url===url,'URL reload');
 const b2=await chromium.launch({headless:true,args:['--disable-gpu']});
 try{
 const fresh=await make(await setup(w,b2),prefix+'-fresh');
 await fresh.go(url);const freshResult=await result(fresh,'fresh','queue-no-skill-1','Queue repair','No skill');fresh.requireGood(freshResult.url===url,'fresh address');await fresh.finish();
 }finally{await b2.close()}
 await runAgain(u);await testRun(u,'again','queue','no-skill');await docs(u,'default');
 await u.copy('default','queue','no-skill');
}
async function plain(u){
 await u.go();await u.read('home');await u.act('runs-tab');let s=await u.read('pure-results',300);
 const all=await u.p.evaluate(()=>[...document.querySelectorAll('#run-select option')].map(e=>e.textContent));
 save(prefix+'-history-'+w,all);u.requireGood(all.length===s.runCount&&all.some(t=>t.startsWith('fifth-f03 '))&&all.some(t=>t.startsWith('seventh-h32 '))&&all.some(t=>t.includes('No skill')),'All history',{count:all.length});
 await u.go(u.base+'?view=results');s=await u.read('pure-address',230);u.requireGood(s.runCount===all.length,'All history by URL');
 await u.go();await u.read('before-download');
 const dl=u.p.waitForEvent('download',{timeout:3200}).catch(()=>null);
 await u.act('download');const file=await dl;
 if(file){const dest=prefix+'-public-'+w+'-'+file.suggestedFilename().replaceAll('/','_');await file.saveAs(path+'/'+dest);u.mark('saved-public-data',{name:file.suggestedFilename(),dest,bytes:fs.statSync(path+'/'+dest).size,url:file.url()});u.requireGood(fs.statSync(path+'/'+dest).size>0,'downloaded data')}
 else {u.requireGood(u.p.url()!==u.base,'Download followed URL',{url:u.p.url()})};
 await u.read('downloaded');
}
async function change(u){
 await u.go();await u.act('conditions-tab');await testRun(u,'first-run','queue','no-skill');
 await u.pick('prepare-task','seventh-image-compare','image');await u.pick('prepare-arm','interface-design','interface');
 let s=await u.read('unpublished-before');await u.copy('empty','seventh-image-compare','interface-design');
 for(const [n,task,title] of [['a','seventh-image-compare','miniPaint comparison'],['b','svg-palettes','SVG Palettes']]){
 if(n==='b')await u.pick('prepare-task',task,'svg');
 s=await out(u,'empty-'+n);const addr=s.url;
 u.requireGood(s.heading.includes('No published run')&&s.heading.includes(title)&&s.heading.includes('Interface Design')&&!addr.includes('run='),'Empty '+n,{heading:s.heading,url:addr});
 await u.reload();s=await u.read('empty-reload-'+n);
 u.requireGood(s.heading.includes(title)&&s.heading.includes('Interface Design')&&addr===s.url,'Empty reload '+n);
 await u.act('Prepare a comparison',{scroll:true});await testRun(u,'prepare-'+n,task,'interface-design');await u.copy('prepare-'+n,task,'interface-design');
 }
 await u.pick('prepare-arm','productive-ui','productive');await u.read('productive-run');
 s=await out(u,'productive-results');u.requireGood(s.heading.includes('SVG Palettes')&&s.heading.includes('Productive UI'),'Productive history',{heading:s.heading});
 await runAgain(u);await testRun(u,'productive-return','svg-palettes','productive-ui');
 await u.pick('prepare-arm','no-skill','none');s=await out(u,'none-results');u.requireGood(s.heading.includes('SVG Palettes')&&s.heading.includes('No '),'No skill history',{heading:s.heading});
 await runAgain(u);await testRun(u,'none-return','svg-palettes','no-skill');
 await u.pick('prepare-task','queue','restore');s=await out(u,'restore-result');u.requireGood(s.heading.includes('queue-no-skill-1'),'Restore previous',{heading:s.heading});
}
main(async env=>{
 for(const scenario of cases){
 const u=await make(await env.setup(w),prefix+'-'+scenario);try{
 if(scenario==='default')await defaults(u,env);else if(scenario==='pure')await plain(u);else if(scenario==='change')await change(u);else await exploreDeep(u,scenario);
 }catch(e){u.mark('interruption',{error:e.stack});console.log('STOP',w,scenario,e.stack);try{await u.read('interrupted')}catch{}}
 finally{await u.finish()}
 }
},prefix+'-'+w)
