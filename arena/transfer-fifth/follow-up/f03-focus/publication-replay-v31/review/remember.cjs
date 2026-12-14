const {session,sleep,save,actions,cp,path,D}=require('./helpers.cjs');
session(async({fresh,tab})=>{let b=await fresh();
for(let choice of [0,1,2])for(let remember of [true,false]){
 await Promise.all([0,1,2].map(async i=>{
 let t=await actions(await tab(b,i,'remember-'+choice+'-'+Number(remember)+'-'+i)),{p,mobile,log,k,keys,press,snap,out,c}=t;
 const read=async(page,mark)=>{let open=await page.locator('select#se-storage-pref').isVisible();let state={open,storage:await page.evaluate(()=>Object.keys(localStorage)),preference:await page.evaluate(()=>document.cookie.split(';').map(x=>x.trim()).filter(x=>/storage|pref/i.test(x)))};log(mark,state);return state};
 if(mobile)await press('select#se-storage-pref');await keys('Home',...Array(choice).fill('ArrowDown'));if(mobile)await keys('Enter');
 if(!remember){if(mobile)await press('#se-remember');else await keys('Tab','Space')}
 await snap('choice');let selected=await p.locator('select#se-storage-pref').inputValue(),checked=await p.locator('#se-remember').isChecked();
 if(mobile)await press('#storage_ok');else{await t.tabTo('storage_ok');await keys('Enter')};await sleep(360);let before=await read(p,'beforeReload');
 await p.reload({waitUntil:'domcontentloaded',timeout:15000});await sleep(1200);let reload=await read(p,'afterReload');await snap('reload');
 let np=await c.newPage();await np.goto(t.base,{waitUntil:'domcontentloaded',timeout:20000});await sleep(1200);let next=await read(np,'newPage');await np.screenshot({path:out+'/new-page.png'});
 let result={i,selected,checked,before,reload,next};save(out+'/choice.json',result);console.log(i,choice,checked,selected,reload.open,next.open,before.preference);await c.close()
 }))
}})
