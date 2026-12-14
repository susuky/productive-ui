const {session,sleep,save,actions,cp,path,D}=require('./helpers.cjs');
session(async({fresh,tab,aport})=>{let b=await fresh();await Promise.all([0,1,2].map(async i=>{
 let t=await actions(await tab(b,i,'target'+i,'arena','http://localhost:'+aport+'/arena/?view=results&run=seventh-h32')),{p,log,k,keys,press,snap,out,c,view}=t;
 await snap('ready');console.log(i,p.url(),JSON.stringify((await view()).slice(0,10)),await t.show('direct'));if(!i)console.log('controls',JSON.stringify(await p.locator('h1:visible,h2:visible,h3:visible,h4:visible,select:visible').evaluateAll(els=>els.slice(0,7).map(e=>[e.tagName,e.id,e.className,e.innerText.slice(0,80),e.parentNode.tagName,e.parentNode.id,e.parentNode.className,e.parentNode.parentNode.id]))));
 await press('#conditions-tab');await sleep(320);await snap('back');console.log('back focus',i,await t.show('task'));await press('#runs-tab');await sleep(300);await snap('restored');console.log('restored',i,p.url(),await t.show('focus'));
 if(i===0){
 let seq=[];for(let n=1;n<=13;n++){let f=await keys('Tab');seq.push([n,...f.slice(0,6),f[6]?.slice(0,32)]);if(f[6]==='Open isolated preview')break}console.log('tabs after',JSON.stringify(seq))}
 }))})
