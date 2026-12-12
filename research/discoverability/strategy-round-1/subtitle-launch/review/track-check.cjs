const {run,snap,save,hit,getfile,pause,cp,route,fs,path}=require('./probe.cjs');
const {upload}=require('./subtitle.cjs');
run('track-test',async({p,c,d,alias,width,steps})=>{
 let frame=alias==='P01'?'timing':'playback';await hit(p,p.locator('a[href="'+frame+'.html"]').first());
 const status=()=>p.evaluate(()=>{let v=document.querySelector('video');return {t:v.currentTime,playing:!v.paused,tracks:[...v.textTracks].map(t=>[t.mode,t.label,[...(t.activeCues||[])].map(c=>c.text)])}});
 await pause(650);steps.push(['default',await status()]);
 await upload(p,alias==='P01'?'#choose':'#file','review/trial/'+alias+'/'+width+'/editor-Sundown-timed.vtt');await pause(370);
 await p.evaluate(()=>document.querySelector('video').pause());await p.locator('video').scrollIntoViewIfNeeded();
 for(let t of [3.15,3.25,5.65,6.5]){await p.evaluate(t=>document.querySelector('video').currentTime=t,t);await pause(260);steps.push([t,await status()]);await snap(p,d,'at-'+t)}
 await p.evaluate(()=>{let v=document.querySelector('video');v.currentTime=2.9;return v.play()});await pause(780);steps.push(['playing',await status()]);await snap(p,d,'playing')
},alias=>['P01','P05'].includes(alias))
