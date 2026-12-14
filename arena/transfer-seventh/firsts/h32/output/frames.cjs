const run=require('./runner.cjs');
run(async({open,devices,assert,sample,fs})=>{
 await Promise.all(devices.map(async device=>{
  let p=await open(device),[w]=device;
  const cap=async (state,fullPage=false)=>p.screenshot({path:'output/'+state+'-'+w+'.png',fullPage});
  const invoke=async selector=>w<600?p.tap(selector):p.click(selector);
  const active='article[data-id=R03]';
  if(w===320){
   const alt=await p.addStyleTag({content:'.display {order:2} #deck {display:flex;flex-direction:column}.tools{order:-1} #waveform{height:130px} #targets.compact [data-handle] {top:50%;height:44px;transform:translate(-50%,-50%)} #targets.compact #trim-start{margin-left:-36px} #targets.compact #trim-end{top:50%;margin-left:36px} #targets.compact #move{top:50%}'});
   await invoke('.marker[data-id=R03]');await invoke('#detail');await p.fill('#start','9375');await invoke('button[type=submit]');
   await cap('alternate');
   await alt.evaluate(el=>el.remove());await invoke('#undo');await invoke('.marker[data-id=R01]');
  }
  await cap('initial');await invoke('.marker[data-id=R03]');
  await invoke('#detail');await p.fill('#start','9375');await cap('edit');
  await invoke('button[type=submit]');await p.waitForTimeout(2600);await cap('corrected',true);
  console.log(w,await p.evaluate(()=>({window:[innerWidth,innerHeight],scroll:[scrollX,scrollY],width:document.body.scrollWidth,focus:document.activeElement.id,selected:document.querySelector('article.selected')?.innerText,times:document.querySelector('#active').innerText})));
 }))
})
