const {execute,restore,inspect,video,event,shot}=require('./actions.cjs');
execute('restore-pilot',async({open})=>{for(const [w,h] of [[1440,900],[320,480]]){let p=await open(w,h);await restore(p);await inspect(p,'restore'+w);await shot(p,'restore'+w);if(await p.locator('video:visible').count()===1)event('media',await video(p))}})
