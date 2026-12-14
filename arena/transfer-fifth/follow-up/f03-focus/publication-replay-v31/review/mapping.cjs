const {session,sleep,save,actions,cp,path,D,fs}=require('./helpers.cjs');
session(async({fresh,tab,aport})=>{
 let b=await fresh();
 await Promise.all(['seventh-h03','seventh-h32','fifth-f03','seventh-h04','seventh-h02'].map(async run=>{
 let t=await actions(await tab(b,0,run+'-entry','arena','http://localhost:'+aport+'/arena/?view=results&run='+run)),{p,snap,view,press,log,out}=t;
 await snap('direct');let rt=await p.locator('body').innerText(),i=rt.lastIndexOf(run);console.log(run,'entry',p.url(),rt.slice(i-50,i+280));let links=await p.locator('a:visible').evaluateAll(els=>els.map(e=>{let r=e.getBoundingClientRect();return [e.innerText.trim(),e.getAttribute('aria-label'),e.getAttribute('href'),e.target,Math.round(r.y)]}).filter(e=>e[4]<1700));save(out+'/links.json',links);if(run==='seventh-h03')console.log(JSON.stringify(links.slice(0,15)));
 await press('#conditions-tab');await sleep(280);await snap('back');console.log('back',run,p.url(),await p.locator('#prepare-task').inputValue(),await p.locator('#prepare-arm').inputValue());await t.c.close()}));
 await Promise.all([1,2].map(async i=>{let t=await actions(await tab(b,i,'menu'+i,'arena')),{p,snap,press,log,out,k}=t;await press('#conditions-tab');await sleep(200);await press('#prepare-task');await k('Home','m','i','n','i','Enter');await sleep(380);await snap('chosen');console.log(i,p.url());await press('#prepare-arm');await k('Home','i','n','t','Enter');await sleep(360);await snap('chosen-skill');console.log(i,p.url());await press('#runs-tab');await sleep(300);await snap('results');console.log(i,p.url())}))
})
