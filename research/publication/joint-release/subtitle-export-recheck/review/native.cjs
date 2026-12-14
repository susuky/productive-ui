const {execute,inspect,video,event,shot,button,dir,path,fs,input,save}=require('./workflow.cjs');
const label=process.argv[2]||'native';
const files=process.argv.slice(3);
execute(label+'-run',async({open})=>{
 for(const source of files){
 const name=label+'-'+path.basename(source,'.vtt');
 const p=await open(1440,900,'playback.html');
 const v=p.locator('video:visible');
 const file=path.resolve(dir,source);
 event('beforeMedia',{name,...await video(p)});
 await p.waitForFunction(()=>{let v=document.querySelector('video');return v.readyState>=2&&v.seekable.length>0&&v.seekable.end(0)>11&&v.videoWidth>0},null,{timeout:6000});
 event('ready',{name,...await video(p)});
 const upload=button(p,'Play your downloaded Sundown VTT');await upload.setInputFiles(file);
 await p.waitForTimeout(250);
 const tracks=()=>v.evaluate(v=>[...v.textTracks].map(t=>({label:t.label,kind:t.kind,mode:t.mode,cues:[...t.cues||[]].map(c=>{const span=document.createElement('span');span.append(c.getCueAsHTML());return {id:c.id,from:c.startTime,to:c.endTime,align:c.align,raw:c.text,plain:span.textContent,html:span.innerHTML}})})));
 const tr=await tracks();event('parsed',{name,tracks:tr});save(name+'-parsed.json',tr);
 event('loadStatus',await p.getByRole('status').innerText());
 const active=async()=>v.evaluate(v=>({time:v.currentTime,seeking:v.seeking,readyState:v.readyState,paused:v.paused,active:[...v.textTracks].filter(t=>t.mode==='showing').flatMap(t=>[...t.activeCues||[]].map(c=>({id:c.id,text:c.getCueAsHTML().textContent})))}));
 const seek=async t=>{await v.evaluate((v,t)=>{v.pause();v.currentTime=t},t);await p.waitForFunction(t=>{const v=document.querySelector('video');return !v.seeking&&v.readyState>=2&&Math.abs(v.currentTime-t)<.035},t,{timeout:3000});await p.waitForTimeout(95)};
 const selected=tr.find(t=>t.mode==='showing');
 if(!selected?.cues?.length){event('noShowing',name);await shot(p,name+'-no-track');continue}
 const second=selected.cues[1],samples=[['before',second.from-.06],['onset',second.from+.06],['inside',4.2],['late',second.to-.06],['after',second.to+.06],['format',6.5],['chinese',9.5]];
 if(source==='desktop2.vtt')samples.push(['first',1.5],['last',11.1]);
 for(const [k,t] of samples){await seek(t);event('sample',{name,k,target:t,...await active()});await v.screenshot({path:path.join(dir,name+'-'+k+'.png')});if(k==='inside')await shot(p,name+'-page')}
 if(source==='desktop2.vtt'||source==='fresh2-continued.vtt'){
 await seek(second.from-.28);
 const changes=await v.evaluate(async(v,end)=>{let track=[...v.textTracks].find(t=>t.mode==='showing');const changes=[];function log(e){changes.push({event:e.type,at:v.currentTime,ids:[...track.activeCues||[]].map(c=>c.id)})}track.addEventListener('cuechange',log);v.muted=true;log({type:'before'});await v.play();await new Promise(done=>{let start=Date.now();function tick(){if(v.currentTime>=end||Date.now()-start>6000)done();else requestAnimationFrame(tick)}tick()});v.pause();log({type:'after'});track.removeEventListener('cuechange',log);return changes},second.to+.25);event('realPlayback',{name,changes})
 }
 await p.close();
 }
})
