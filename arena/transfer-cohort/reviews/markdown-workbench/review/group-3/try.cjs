const {start,buttons,save,shot}=require('./common.cjs');
const {load,nav,note,press,add}=require('./ui.cjs');
start(async({open,entries})=>{for(const {alias,entry} of entries)for(const wh of [[1440,900],[320,480]]){
 const p=await open(entry,wh); const info=async()=>console.log((await buttons(p)).filter(x=>!x.includes('heading')).join(' / '));
 console.log(alias,wh);
 try{await load(p); await nav(p);await info();await press(p,note(p,1));await add(p);console.log('ADD', (await buttons(p)).filter(x=>/dialog|textbox|cancel|^.*save|remove|create|confirm|rename|add book/i.test(x)).join(' / '));}
 catch(err){console.log(String(err));await info(); await shot(p,'discovery/'+alias+'-'+wh[0]+'.png')}
 await p.context().close()
}}).catch(e=>{console.error(e);process.exitCode=1})
