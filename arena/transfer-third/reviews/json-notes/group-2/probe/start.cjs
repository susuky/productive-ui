const {fs,path,root,group,read,entries,dims,input,wait,write,run,open,screen,snap}=require('../common.cjs');
const {btn,text,hit,press,note,summary,entriesAt,pick,menu,upload,expand,edit,mode}=require('../ui.cjs');
run(async b=>{for(const {alias} of entries){for(const v of [dims[0],dims[4]]){const o=await open(b,alias,v),s=o.prefix;
try{
 await upload(o);
 if(!(await o.p.locator('body').innerText()).includes('詠芯')){console.log(s,'load:',await summary(o));continue}
 await expand(o); const before=await entriesAt(o);
 await edit(o,4,7);console.log(s,before,await entriesAt(o));
 await press(o,/切換 Tree|Tree ▾/);console.log('mode',(await summary(o)).match(/.*(?:[Cc]ode|[Tt]ree).*/g));await hit(o,text(o,/^Code$/i).last(),true);await wait(220);
 console.log('post',(await summary(o)).substring(0,670));
 await screen(o,'probe/'+s+'-code');
}catch(e){console.log('EXC',s,e.message.slice(0,280),(await summary(o)).slice(0,900));await screen(o,'probe/'+s+'-exc')}
finally{await o.ctx.close()}}}});
