const {launch,names,ui,snap,write,start,cfg,fs,dir,root,path,place,fixture,specs,group}=require('./base.cjs'),{screen}=require('./drag.cjs');
(async()=>{let b=await launch();try{for(const a of names){for(const [w,h] of [[390,640],[320,480]]){
const p=await start(b,a,w,h);try{await (await screen(p,'P03')).tap();await p.waitForTimeout(450);await p.locator('#x').evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await p.waitForTimeout(200);
const file='runs/'+a+'/plate-'+w;await snap(p,file+'.png');write(file+'.json',await ui(p))
}finally{await p.context().close()}}}}finally{await b.close()}})()
