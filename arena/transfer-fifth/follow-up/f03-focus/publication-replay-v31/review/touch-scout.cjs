const {session,sleep,save,actions,cp,path,D}=require('./helpers.cjs');
session(async({fresh,tab})=>{let b=await fresh();await Promise.all([0,1,2].map(async i=>{
 const t=await actions(await tab(b,i,'touch'+i,'arena')),{p,k,keys,hit,press,drag,snap,view,log,out}=t;
 await press('#conditions-tab');await sleep(350);
 if(!i){
 for(let s of ['rec','record','mini','svg']){
 await t.tabTo('prepare-task');await keys('Home',...s.split(''));await sleep(120);await keys('Tab','Home',...(s==='mini'?['i','n','t']:['p','r','o']));await sleep(200);console.log(s,p.url());
 await press('#runs-tab');await sleep(220);await snap(s);console.log(s+' result',p.url(),JSON.stringify((await view()).slice(0,15)));await press('#conditions-tab');await sleep(200)}
 }else{
 await press('#prepare-task');await snap('tasks');await hit(91,147+5*27);await sleep(300);await snap('mini');console.log(i,'task',p.url());
 await press('#prepare-arm');await snap('skills');await t.drag(208,445,208,268,16);await snap('skills-motion');console.log('scroll',i,await t.inspect())
 }
 }))});
