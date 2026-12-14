const {S,storage,server,launchFallback,open,wait,keys,focus,shot,prefs,shape,draw}=require('./exercise.cjs')
async function test(n){let {srv,url}=await server(n),b=await launchFallback(),a=[],p=await open(b,0,url.replace('127.0.0.1','svg-review.invalid'),S,a);let show=async k=>{await wait(200);await shot(p,n+'-compare-'+k);let r={step:k,active:await focus(p),drawing:await draw(p),selections:await p.evaluate(()=>[...document.querySelectorAll('[id^=selectorGroup]')].filter(t=>t.getBoundingClientRect().width&&getComputedStyle(t).display!=='none').map(t=>[t.id,...['x','y','width','height'].map(x=>Math.round(t.getBoundingClientRect()[x]))]))};a.push(r);console.log(n,k,r.active,r.selections)};
try{
if(await p.locator('button#storage_ok').isVisible())await p.locator('button#storage_ok').click();await wait(480);
await p.mouse.click(42,16);await wait(300);let ch=p.waitForEvent('filechooser',{timeout:4000}).catch(()=>null);await p.locator('#tool_open').click();let chooser=await ch;if(!chooser)throw Error('no chooser');await chooser.setFiles(S+'/marina.svg');await wait(580);await shape(p,0,a,'pier');await p.keyboard.down('Shift');await shape(p,0,a,'beacon');await p.keyboard.up('Shift');await show('selected');await keys(p,a,'Tab');await show('tab')
}catch(e){a.push({error:e.message});console.log(n,e.message);await shot(p,n+'-compare-fail')}
finally{storage(S,n+'-compare',a);await b.close();srv.close()}}
Promise.all(['upstream','svg'].map(test)).catch(e=>{console.error(e);process.exitCode=1})
