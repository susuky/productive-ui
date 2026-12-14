const {main,pause,shot,save,path}=require('./base.cjs'),{make,state}=require('./ui.cjs'),fs=require('node:fs');
const [prefix,width,...cases]=process.argv.slice(2),w=Number(width);
async function first(u){
 await u.go();await u.read('entry');await u.act('conditions-tab');let s=await u.read('first');
 if(!u.mobile){
  for(const [key,id] of [['Shift+Tab','Full protocol'],['Shift+Tab','Task brief'],['Tab','Full protocol'],['Tab','prepare-task'],['Tab','prepare-arm'],['Shift+Tab','prepare-task']]){
  const f=await u.keypress(key,85);u.requireGood((f.id===id||f.label===id)&&f.at&&f.full,'First '+key+' '+id,{f});await u.read('verify-'+id.replaceAll(' ','-'),25)
  }
 }
 await u.resource('Task brief','first-brief',{rev:true});
 s=await state(u.p);await u.resource('Full protocol','first-protocol',{rev:s.focus.id==='prepare-task'||s.focus.id==='prepare-arm'});
 await u.copy('first','queue','no-skill');
}
async function selectHistory(u,a,b){
 await u.go(u.base+'?view=results&run='+a);await u.read('start');
 const value=await u.p.evaluate(b=>Array.from(document.querySelectorAll('#run-select option')).find(e=>e.textContent.startsWith(b+' ·')).value,b);
 await u.pick('run-select',value,'history');const s=await u.read('history');
 u.requireGood(s.heading.includes(b),'Chosen '+b,{heading:s.heading,url:s.url});
 await u.reload();const r=await u.read('history-reload');u.requireGood(r.heading.includes(b),'Preserved '+b);
 console.log('history',b,r.url,r.heading);
 if(b==='queue-baseline')await u.resource('Raw observations','fixture-raw');
 await u.act('conditions-tab',{rev:true});const t=await u.read('run');console.log(b,t.url,t.copy,t.items.slice(10,16).map(e=>[e.label,e.value]),t.focus.id,t.version.slice(0,120));
 if(t.copy){
  const task=u.by(t,'prepare-task').value,arm=u.by(t,'prepare-arm').value;
  await u.copy('history',task,arm);
 }
 await u.act('runs-tab',{rev:true});const x=await u.read('back-results');console.log('return',b,x.url,x.heading);
 if(b!=='queue-baseline')u.requireGood(x.heading.includes(b),'Results roundtrip '+b,{url:x.url});
}
const pairs={release:['seventh-h03','seventh-h02'],svgRelease:['fifth-f03','fifth-f09'],noSkill:['seventh-h03','seventh-h09'],fixture:['queue-no-skill-1','queue-baseline'],version:['queue-no-skill-1','queue-productive-ui-v07-1']};
main(async env=>{for(const scenario of cases){const u=await make(await env.setup(w),prefix+'-'+scenario);
 try{if(scenario==='first')await first(u);else await selectHistory(u,...pairs[scenario])}
 catch(e){u.mark('interruption',{error:e.stack});console.log('STOP',w,scenario,e.stack);try{await u.read('interrupted')}catch{}}
 finally{await u.finish()}
}},prefix+'-'+w)
