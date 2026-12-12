const {run,snap,save,hit,getfile,pause,cp,route,fs,path}=require('./probe.cjs');
async function nativeCheck(c,d,movie,subtitle,name){
 let q=await c.newPage();
 try{
 await q.setContent('<body style="background:#222;color:#fff"><video style="max-width:100%" controls muted playsinline></video><div></div></body>');
 let results=await q.evaluate(async ({movie,vtt})=>{
 const v=document.querySelector('video'),t=document.createElement('track');
 const url=(s,m)=>URL.createObjectURL(new Blob([Uint8Array.from(atob(s),c=>c.charCodeAt(0))],{type:m}));
 v.src=url(movie,'video/webm');t.kind='subtitles';t.srclang='en';t.default=true;t.src=url(vtt,'text/vtt');v.append(t);t.track.mode='showing';
 const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));for(let i=0;i<100&&(v.readyState<2||t.readyState!==2);i++)await wait(50);
 const cues=[...(t.track.cues||[])].map(x=>[x.id,x.startTime,x.endTime,x.text]);const tests=[];
 function observe(){tests.push([v.currentTime,[...(t.track.activeCues||[])].map(x=>x.text)])}
 for(let at of [0.2,1,3.05,3.15,3.3,5.65,5.9,7,10,11.9,3.4]){v.currentTime=at;while(v.seeking)await wait(10);await wait(20);observe()}
 await v.play();await wait(300);observe();v.pause();document.querySelector('div').textContent='currentTime '+v.currentTime+' | '+cues.length+' cues | '+tests.at(-1)[1].join(' / ');return {cues,tests,duration:v.duration,dimensions:[v.videoWidth,v.videoHeight],ready:t.readyState,error:v.error?.message}
 },{movie:fs.readFileSync(movie).toString('base64'),vtt:fs.readFileSync(subtitle).toString('base64')});
 await q.screenshot({path:d+'/'+name+'.png'});save(d+'/'+name+'.json',results);return results
 }finally{await q.close()}
}
async function upload(p,q,file){let [fc]=await Promise.all([p.waitForEvent('filechooser',{timeout:3000}),hit(p,p.locator(q).first())]);await fc.setFiles(file);await pause(280)}
async function time(q){return q.evaluate(()=>{const v=document.querySelector('#film');return {start:document.querySelector('#start').value,end:document.querySelector('#end').value,caption:document.querySelector('#caption').value,time:v.currentTime,ready:v.readyState,duration:v.duration,play:!v.paused,src:v.getAttribute('src'),reconnect:!document.querySelector('#reconnect').hidden}})}
async function listen(p,d,steps,tag){let start=await time(p);await hit(p,p.locator('#play'));await pause(340);let during=await time(p);await hit(p,p.locator('#play'));steps.push([tag,start,during,await time(p)]);await snap(p,d,tag)}
async function task({p,b,c,d,steps,errors,width,base,options,alias}){
 await hit(p,p.locator('#files'));let movie=await getfile(p,d,p.locator('dialog a[href="sundown.webm"]'),'sample'),vtt=await getfile(p,d,p.locator('dialog a[href="sundown.vtt"]'),'sample');await p.keyboard.press('Escape');
 await hit(p,p.locator('.cover'));await p.locator('#later').waitFor({state:'visible'});await pause(330);steps.push(['opened',await time(p)]);
 await hit(p,p.locator('#later'));await p.locator('#caption').fill('聽到第二聲。\nA higher note follows.');await p.locator('#caption').press('Tab');await pause(320);
 await snap(p,d,'edited');steps.push(['edited',await time(p)]);await listen(p,d,steps,'playing');
 let exp=await getfile(p,d,p.locator('#export'),'editor');
 if(await p.locator('#srt').count())await getfile(p,d,p.locator('#srt'),'editor');
 await hit(p,p.locator('#files'));let backup=await getfile(p,d,p.locator('#backup'),'backup');await pause(250);
 steps.push(['files',movie,vtt,exp,backup]);await p.reload();await pause(500);await snap(p,d,'reopened');steps.push(['reopened',await time(p)]);
 await nativeCheck(c,d,movie,exp,'native-edited');
 if(width===1440)await nativeCheck(c,d,movie,vtt,'native-original');
 let remote=await b.newContext(options);try{let q=await remote.newPage();q.setDefaultTimeout(3300);q.on('dialog',async m=>{steps.push(['targetDialog',m.message()]);await m.accept()});await q.goto(base+route);
 await upload(q,'#welcome [data-open=json]',backup);await snap(q,d,'transferred');steps.push(['transferred',await time(q)]);
 if(await q.locator('#reconnect').isVisible())await upload(q,'#reconnect',movie);await listen(q,d,steps,'restored-playback');await getfile(q,d,q.locator('#export'),'restored')
 }finally{await remote.close()}
 let local=await b.newContext(options);try{let q=await local.newPage();q.setDefaultTimeout(3300);q.on('dialog',async m=>{steps.push(['localDialog',m.message()]);await m.accept()});await q.goto(base+route);
 await upload(q,'#welcome [data-open=video]',movie);await hit(q,q.locator('#files'));await upload(q,'dialog [data-open=vtt]',vtt);await pause(200);await q.locator('#target').selectOption({label:'All cues'});await hit(q,q.locator('#later'));await getfile(q,d,q.locator('#export'),'all');await hit(q,q.locator('#undo'));await getfile(q,d,q.locator('#export'),'undo');await hit(q,q.locator('#files'));let localBackup=await getfile(q,d,q.locator('#backup'),'local');
 await q.reload();await pause(300);await snap(q,d,'local-reopened');steps.push(['local-reopened',await time(q)]);
 let other=await b.newContext(options);try{let t=await other.newPage();t.setDefaultTimeout(3200);t.on('dialog',async m=>{steps.push(['otherDialog',m.message()]);await m.accept()});await t.goto(base+route);await upload(t,'#welcome [data-open=json]',localBackup);await snap(t,d,'local-transferred');steps.push(['local-transferred',await time(t)]);if(await t.locator('#reconnect').isVisible())await upload(t,'#reconnect',movie);await listen(t,d,steps,'local-reattached')}finally{await other.close()}
 }finally{await local.close()}
}
module.exports={task,nativeCheck,upload,time,listen};if(require.main===module)run('trial',task);

