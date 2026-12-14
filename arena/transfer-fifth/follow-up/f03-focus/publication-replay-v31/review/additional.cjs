const {session,sleep,save,actions,cp,path,D}=require('./helpers.cjs');const {flow}=require('./palette-visible.cjs');const {menu}=require('./native.cjs');
session(async({fresh,tab})=>{let b=await fresh();
 await Promise.all([0,1,2].map(async i=>{let t=await actions(await tab(b,i,'save-normal'+i)),{p,k,hit,log,out,c,press,snap}=t,x=await flow(t);await x.init();await x.open(D+'/sapphire.svg');await press('#copper');await press('#palette-toggle');await x.fill(1);await press('#palette-toggle');await x.cap('edited');
 if(i)await hit(51,17);else await menu(t,'tool_save');let wait=p.waitForEvent('download',{timeout:5500}).catch(()=>null);
 if(i)await press('#tool_save');else await k('Enter');await sleep(480);await snap('save');let d=await wait;if(d){await d.saveAs(out+'/ordinary-'+d.suggestedFilename());console.log('ordinary',i,d.suggestedFilename())}else console.log('missing download',i);await c.close()
 }));
 await Promise.all(['Space','Enter'].map(async key=>{for(let n=0;n<=3;n++){
 let t=await actions(await tab(b,0,'activate-'+n+'-'+key)),{p,k,hit,log,out,c,press,snap,show}=t;
 for(let x=0;x<n;x++)await k('Tab');let before=await show('ready');await k(key);await sleep(330);await snap('action');let after=await show('done');let state={key,before,after,menu:await p.locator('#tool_open').isVisible(),dialog:await p.locator('select#se-storage-pref').isVisible()};save(out+'/state.json',state);console.log(n,key,before[1],after[1],after[3],state.menu,state.dialog);await c.close()
 }}))
})
