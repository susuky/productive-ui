const {session,sleep,save,actions,cp,path,D}=require('./helpers.cjs');
session(async({fresh,tab})=>{
 const b=await fresh();
 await Promise.all([0,1,2].map(async i=>{
 const t=await actions(await tab(b,i,'choices'+i)),{p,log,k,keys,snap,show,press,hit,mobile}=t;
 const shot=async n=>{let f=await show(n);await snap(n);return f};
 const refresh=async name=>{await p.reload({waitUntil:'domcontentloaded',timeout:18000});await sleep(1300);await shot(name);let vis=await p.locator('select#se-storage-pref').isVisible();log('prompt-on-reload',name,vis);console.log(i,name,vis);return vis};
 const choose=async(n)=>{await press('select#se-storage-pref');await shot('open-'+n);await keys('Home',...Array(n).fill('ArrowDown'),'Enter');await sleep(230);let f=await shot('option-'+n);console.log('option',i,n,f[7])}
 if(!i){
 await shot('initial');let path=[];for(let key of ['Shift+Tab','Shift+Tab','Shift+Tab','Shift+Tab','Tab','Shift+Tab','Tab','Tab','Tab','Tab'])path.push((await keys(key))[1]);console.log('cycle',path);
 await keys('Tab','Space');await shot('unchecked');await keys('Space','Tab','Tab','Enter');await sleep(270);await shot('cancel');if(!await refresh('after-cancel'))return;
 for(let n of [0,1,2])await choose(n);await keys('Tab','Space','Tab','Space');await sleep(380);await shot('ok-no-remember');if(!await refresh('unremembered'))return;
 await keys('ArrowDown','Tab','Tab','Enter');await sleep(380);await shot('accepted');await refresh('remembered');return
 }
 await shot('initial');for(let n of [0,1,2])await choose(n);await press('#se-remember');await shot('unchecked');await press('#storage_cancel');await shot('cancel');if(!await refresh('after-cancel'))return;
 await choose(1);await press('#se-remember');await shot('unchecked-again');await press('#storage_ok');await shot('ok-no-remember');if(!await refresh('unremembered'))return;
 await choose(i);await press('#storage_ok');await shot('accepted');await refresh('remembered');
 }))
});
