const {session,sleep,save,actions,cp,path,A,fs}=require('./helpers.cjs');const {tools}=require('./journey.cjs');
session(async({fresh,tab})=>{let b=await fresh();await Promise.all([0,1,2].map(async i=>{
 let t=await actions(await tab(b,i,'defaults-'+i,'arena')),{p,k,hit,log,out,c}=t,{frame,nav,copy,choose,prepare}=await tools(t);let states=[];
 const add=async n=>{let a=await frame(n);states.push([n,a.url,a.top,a.selectors])};
 await add('entry');await nav('conditions-tab');await add('run');await nav('runs-tab');await add('current');await p.reload({waitUntil:'load',timeout:20000});await sleep(2200);await add('reload');console.log(i,'unchanged',JSON.stringify(states));save(out+'/readback.json',states);await c.close();
 if(i){let u=await actions(await tab(b,i,'popup-test-'+i,'arena'));await u.press('#conditions-tab');await u.press('#prepare-task');await u.snap('native-task');const cdp=await u.c.newCDPSession(u.p);await cdp.send('Input.synthesizeTapGesture',{x:104,y:282,duration:120,tapCount:1,gestureSourceType:'touch'});await sleep(480);await u.snap('tap');console.log(i,'pure touch popup',await u.p.locator('#prepare-task').inputValue());await u.c.close()}
}))})
