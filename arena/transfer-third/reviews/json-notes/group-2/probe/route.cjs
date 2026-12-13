const {fs,path,root,group,read,entries,dims,input,wait,write,run,open,screen,snap}=require('../common.cjs');
const {btn,text,hit,press,note,summary,entriesAt,pick,menu,upload,expand,edit,mode,route,noteText,add,list}=require('../ui.cjs');
run(async b=>{for(const {alias} of entries){for(const v of [dims[0],dims[4]]){const o=await open(b,alias,v),s=o.prefix;
try{
 await upload(o);await expand(o);await edit(o,4,7);await route(o);
 await add(o,7,'西區留兩本');await add(o,1,'東區只展示');
 await list(o);console.log(s,(await summary(o)).split('目前欄位').at(-1).slice(-850));
 await screen(o,'probe/'+s+'-list');
}catch(e){console.log('EXC',s,e.message.slice(0,320),(await summary(o)).slice(-590));await screen(o,'probe/'+s+'-exc2')}
finally{await o.ctx.close()}}}});
