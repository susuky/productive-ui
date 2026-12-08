globalThis.upgradePhase='after';
globalThis.updateInstalled=async()=>{
 return page.evaluate(async()=>{
  const registration=await navigator.serviceWorker.getRegistration();
  if(!registration)throw Error('No installed worker');
  const changed=new Promise((resolve,reject)=>{
   const timer=setTimeout(()=>reject(Error('Controller change timeout')),25000);
   navigator.serviceWorker.addEventListener('controllerchange',()=>{clearTimeout(timer);resolve();},{once:true});
  });
  await registration.update();await changed;
  return{active:registration.active?.scriptURL,controller:navigator.serviceWorker.controller?.scriptURL};
 });
};
const rows=[];
for(const k of Object.keys(specs)){
 await use(k);
 let update;
 try{update=await updateInstalled();}catch(error){update={error:error.message};}
 const observed=await observeUpgrade(k,'candidate-first-upgrade');
 const row={...observed,update};rows.push(row);
 fs.writeFileSync(path.join(E,'cache-first-upgrade.json'),JSON.stringify(rows,null,2));
 console.log(JSON.stringify({progress:'cache-first-upgrade',product:k,sourcesCurrent:row.allLoadedSourcesCurrent,wrong:row.loaded.filter(x=>!x.equalsExpectedSource).map(x=>x.url),update}));
}
fs.writeFileSync(path.join(E,'cache-requests-first-upgrade.json'),JSON.stringify(upgradeRequests,null,2));
return rows.map(x=>({product:x.product,sourcesCurrent:x.allLoadedSourcesCurrent,wrong:x.loaded.filter(y=>!y.equalsExpectedSource).map(y=>y.url)}));
