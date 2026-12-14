require('./harness.cjs')(async visit=>{
 for(const [w,h] of [[390,640],[1440,900]]) {
  const p=await visit(w,h);
  await p.evaluate(()=>{
   const a=document.querySelector('audio');
   window.events=[];
   for(const name of ['play','playing','waiting','pause','timeupdate','seeked','seeking','ended','error','canplay']) a.addEventListener(name,()=>events.push([Math.round(performance.now()),name,a.currentTime,a.paused,a.duration,a.readyState]));
  });
  const activate=sel=>p.locator(sel)[w===390?'tap':'click']();
  await activate('.band[data-id=R03] .move');
  await activate('#preview');await p.waitForTimeout(1900);
  console.log('preview',await p.evaluate(()=>events),await p.locator('#status').textContent());
  await p.evaluate(()=>events=[]);
  await activate('#play');await p.waitForTimeout(350);await activate('#play');
  console.log('normal',await p.evaluate(()=>events));
  await p.context().close();
 }
});
