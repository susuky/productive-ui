const {execute,inspect,video,event,shot}=require('./environment2.cjs');
execute('pilot',async({open})=>{const player=await open(1440,900,'playback.html');await inspect(player,'player-init');for(const [w,h] of [[1440,900],[320,480]]){let p=await open(w,h),b=p.getByRole('button',{name:'Files'});await b[w===1440?'click':'tap']();await inspect(p,'files'+w);await shot(p,'files'+w)}})
