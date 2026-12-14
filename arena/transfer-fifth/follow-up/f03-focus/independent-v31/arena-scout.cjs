const {session,sleep,save,actions,cp,path,D}=require('./helpers.cjs');
session(async({fresh,tab})=>{let b=await fresh();await Promise.all([0,1,2].map(async i=>{
 const t=await actions(await tab(b,i,'navigation'+i,'arena')),{p,k,keys,hit,press,snap,view,log,out}=t;
 const capture=async name=>{await snap(name);let v=await p.locator('body').innerText(),controls=await view();save(out+'/'+name+'.json',{url:p.url(),v,controls});console.log(name,i,p.url(),v.slice(0,230));if(i===0)console.log(v.match(/.{0,30}(?:h32|h03|f03).{0,30}/gi)?.slice(0,10))};
 await press('#runs-tab');await capture('all');if(!i){let list=await p.locator('a:visible').evaluateAll(a=>a.map(e=>[e.innerText.trim(),e.getAttribute('href')]).filter(r=>/h32|h03|f03/.test(r[1])));console.log('links',JSON.stringify(list.slice(0,18)))};
 await press('#conditions-tab');await capture('again');if(i){await press('#prepare-task');await capture('options');await k('Escape')}else{await keys('Home','s');await keys('v','g');await sleep(500);await capture('palettes');await keys('Tab','p','r','o');await sleep(400);await capture('productive');await press('#runs-tab');await capture('selected');console.log(JSON.stringify((await view()).slice(0,18)))}
 }))});
