const {run,snap,save,hit,getfile,pause,cp,route,fs,path}=require('./probe.cjs');
const {nativeCheck,upload,time,listen}=require('./subtitle.cjs');
async function task({b,c,p,d,steps,errors,width,base,options,alias}){
 let guide=alias==='P01',player=alias==='P05',other=alias==='P07';
 if(guide||player){
 await hit(p,p.locator('a[href="'+(guide?'timing':'playback')+'.html"]').first());
 await snap(p,d,'guide');for(let name of ['sundown.webm','sundown.vtt','timed.vtt'])await getfile(p,d,p.locator('a[href="'+name+'"]').first(),'guide');if(guide)await hit(p,p.locator('a[href="./?demo=sundown"]'));else{await hit(p,p.locator('a[href="./"]').first());await hit(p,p.locator('.cover'))}
 await pause(420);steps.push(['tutorial opening',await time(p)]);await snap(p,d,'deep-link');
 await hit(p,p.locator('#later'));await p.locator('#caption').fill('聽到第二聲。\nA higher note follows.');await pause(240);let exported=await getfile(p,d,p.locator('#export'),'mine');await snap(p,d,'after-export');let next=p.locator('a:visible[href*="'+(guide?'timing.html':'playback.html')+'"]').first();if(!await next.count())await hit(p,p.locator('#files'));next=p.locator('a:visible[href*="'+(guide?'timing.html':'playback.html')+'"]').first();steps.push(['next',await next.evaluate(e=>e.outerHTML)]);await hit(p,next);await pause(250);
 async function watch(k){
 const r=await p.evaluate(()=>{let v=document.querySelector('video');return {t:v.currentTime,playing:!v.paused,duration:v.duration,tracks:[...v.textTracks].map(t=>({label:t.label,mode:t.mode,cues:[...(t.cues||[])].map(x=>[x.startTime,x.endTime,x.text]),active:[...(t.activeCues||[])].map(x=>x.text)})),text:document.querySelector('#result').innerText}});steps.push([k,r]);await snap(p,d,k)
 }
 if(guide){for(let i of [0,1]){await hit(p,p.locator('[data-track="'+i+'"]'));await pause(660);await watch('track'+i)}await upload(p,'#choose',exported)}
 else{await watch('standard');await upload(p,'#file',exported)}
 await pause(450);await watch('mine');await p.locator('video').scrollIntoViewIfNeeded();await p.evaluate(async()=>{let v=document.querySelector('video');v.currentTime=3.25;await v.play()});await pause(350);await watch('exported-playing');
 }else if(other){
 await p.goto(base+route+'#practice');await pause(260);await snap(p,d,'practice');
 for(let name of ['early.srt','synced.srt','sundown.webm','sundown.vtt','timed.vtt'])await getfile(p,d,p.locator('a[href="'+name+'"]').first(),'guide');
 await hit(p,p.locator('[data-demo=early]').first());await pause(360);steps.push(['early',await time(p)]);await snap(p,d,'early');await hit(p,p.locator('#later'));await snap(p,d,'fixed');steps.push(['fixed',await time(p)]);await listen(p,d,steps,'played');
 let srt=await getfile(p,d,p.locator('#srt'),'mine'),vtt=await getfile(p,d,p.locator('#export'),'mine');
 await nativeCheck(c,d,d+'/guide-sundown.webm',vtt,'native-early-fix');steps.push(['ffprobe',cp.execFileSync('ffprobe',['-v','error','-show_packets','-show_entries','packet=pts_time,duration_time','-of','json',srt],{encoding:'utf8'})]);
 let fresh=await b.newContext(options);try{let q=await fresh.newPage();q.setDefaultTimeout(3300);q.on('dialog',async x=>await x.accept());await q.goto(base+route);await upload(q,'#welcome [data-open=vtt]',d+'/guide-early.srt');await snap(q,d,'import-srt');
 await hit(q,q.locator('#next'));steps.push(['imported-early',await time(q)]);await hit(q,q.locator('#later'));steps.push(['imported-edited',await time(q)]);await getfile(q,d,q.locator('#srt'),'re-export');await snap(q,d,'import-corrected')
 }finally{await fresh.close()}
 }
}
run('specific',task,alias=>alias!=='original')

