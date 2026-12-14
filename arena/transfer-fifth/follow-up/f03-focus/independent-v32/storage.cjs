const {server,chromium,S,fs,wait,options,storage,focus,keys,tap,shot,read,prefs}=require('./ops.cjs')
async function profile(i,url,fn){let dir=fs.mkdtempSync(S+'/profile-')
 async function session(dest,run){let c=await chromium.launchPersistentContext(dir,{...options(i),headless:true});let p=c.pages()[0];try{p.setDefaultTimeout(3500);await p.goto(dest);await wait(450);return await run(p)}finally{await c.close()}}
 try{return await fn(session)}finally{if(dir.startsWith(S+'/profile-'))fs.rmSync(dir,{force:true,recursive:true})}}
async function matrix(i,url){
 let cases=[ [0,false], [0,true], [1,false], [1,true], [2,false], [2,true], [0,true,true] ],out=[];
 for(let [index,remember,cancel=false] of cases){
 let a=[],name='storage-'+i+'-'+(cancel?'cancel':index+'-'+Number(remember)),item={name,index,remember,cancel,a};out.push(item);
 try{await profile(i,url,async session=>{
 let actual=await session(url,async p=>{
 item.viewport=await p.evaluate(()=>[innerWidth,innerHeight,visualViewport.width,visualViewport.height,devicePixelRatio,navigator.maxTouchPoints]);
 item.start=await focus(p);
 if(!index&&!remember){let k=['Shift+Tab','Tab','Tab','Shift+Tab','Tab','Tab','Tab','Tab','Shift+Tab','Shift+Tab','Shift+Tab','Shift+Tab'];await keys(p,a,...k);item.loop=a.slice();await keys(p,a,'Tab','Space','Space','Shift+Tab')}
 await prefs(p,i,a,index,remember,cancel,cancel||index===1?'Space':'Enter',name);
 item.applied=await read(p);await shot(p,name+'-applied');await p.reload();await wait(470);item.reloaded=await read(p);return p.url()});
 await session(actual,async p=>{item.restart=await read(p);await shot(p,name+'-restart');if(actual!==url){await p.goto(url);await wait(480);item.clean=await read(p);await shot(p,name+'-plain')}})
 })}catch(e){item.error=e.message}
 storage(S,'storage-'+i,out);
 console.log(name,item.error||[item.start,item.applied?.visible,item.applied?.menu,item.reloaded?.visible,item.restart?.visible,item.clean?.visible,item.applied?.url,item.applied?.cookies,a.find(x=>x.before)?.before.label])}
}
if(require.main===module)(async()=>{const {srv,url}=await server('svg');try{await Promise.all([0,1,2].map(i=>matrix(i,url)))}finally{srv.close()}})().catch(e=>{console.error(e);process.exit(1)})
module.exports={profile}
