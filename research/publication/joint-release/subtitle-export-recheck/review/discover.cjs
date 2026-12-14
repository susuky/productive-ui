const {execute,inspect,video,event,shot}=require('./environment.cjs');
execute('discover',async({open})=>{for(const file of ['index.html','playback.html']){const p=await open(1440,900,file);await p.waitForTimeout(350);await inspect(p,file+'-init');event('media',await video(p));await shot(p,file+'-init')}})
