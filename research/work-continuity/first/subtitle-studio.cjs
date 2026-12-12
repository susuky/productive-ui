module.exports=async(g,{page,apps,url,file,src,read,write,log,snap,ui,btn,txt,click,hit,key,download,put,pdf,body,assert,sleep,base,E,fs,p,cp,w,mark})=>{
const a=g.a,id=s=>g.locator("#"+s),tap=s=>click(g,id(s))
const video=src(a,'sundown.webm'),sub=src(a,'sundown.vtt')
await put(g,video,'#video');await g.waitForFunction(()=>document.querySelector('video')?.readyState>=1,undefined,{timeout:5500});await snap(g,'empty')
await put(g,sub,'#vtt');await id('caption').waitFor();await snap(g,'raw')
assert.equal(await id('start').inputValue(),'00:00.600')
await id('play').focus();await g.keyboard.press(']');assert.equal(await id('start').inputValue(),'00:00.700')
await g.keyboard.press('Control+z');assert.equal(await id('start').inputValue(),'00:00.600')
await tap('later');await id('caption').fill('A bell rings across the lake.');await id('caption').press('Tab');await snap(g,'corrected',true)
mark('times',[await id('start').inputValue(),await id('end').inputValue()])
let f=await download(g,id('export'),'changed.vtt');await tap('files');let j=await download(g,id('backup'),'project.json')
await g.reload();await id('caption').waitFor();assert.equal(await id('caption').inputValue(),'A bell rings across the lake.');await snap(g,'reload')
let h=await page(a,w);await put(h,j,'#json');await h.locator('#caption').waitFor();assert.equal(await h.locator('#start').inputValue(),'00:00.700');await snap(h,'project')
await put(h,video,'#video');await h.waitForTimeout(350);await snap(h,'reattach');assert.equal(await h.locator('#caption').inputValue(),'A bell rings across the lake.');let f2=await download(h,h.locator('#export'),'restored.vtt');assert.equal(read(f2),read(f))
let player=await h.context().newPage();player.a=a;player.w=w;await player.setContent('<meta name="viewport" content="width=device-width, initial-scale=1"><style>body{margin:0;background:#222}video{width:100vw;max-height:100vh}input{display:none}</style><input type="file" multiple><video muted playsinline preload="auto"></video>');await put(player,[video,f]);await player.evaluate(()=>{let v=document.querySelector('video'),files=document.querySelector('input').files;v.src=URL.createObjectURL(files[0]);let t=document.createElement('track');t.kind='subtitles';t.srclang='en';t.default=true;t.src=URL.createObjectURL(files[1]);v.appendChild(t);t.track.mode='showing'})
await player.waitForFunction(()=>{let v=document.querySelector('video');return v.readyState>1&&v.textTracks[0].cues.length===4},undefined,{timeout:5000})
let cues=await player.evaluate(()=>Array.from(document.querySelector('video').textTracks[0].cues,c=>[c.startTime,c.endTime,c.text]));mark('native cues',cues);assert.deepEqual(cues[0],[0.7,2.9,'A bell rings across the lake.']);assert.deepEqual(cues.slice(1).map(c=>c.slice(0,2)),[[3.1,5.6],[6,8.3],[8.8,11.7]])
for(let time of [.65,1.2,2.85,3.3]){let active=await player.evaluate(t=>new Promise(resolve=>{let v=document.querySelector('video');v.onseeked=()=>requestAnimationFrame(()=>resolve(Array.from(v.textTracks[0].activeCues,c=>c.text)));v.currentTime=t}),time);mark('native '+time,active);await snap(player,'native-'+time);assert.deepEqual(active,time<.7?[]:time<2.9?[cues[0][2]]:[cues[1][2]])}
await h.context().close()

}
