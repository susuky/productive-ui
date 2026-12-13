const {fs,out,save,load,url,study,start,opts,shot,pause,snapshot}=require('./common.cjs');(async()=>{const b=await start();try{
await Promise.all([390,320,1440].map(async w=>{const p=await b.newPage(opts(w));const link=load('visitor/product-'+w+'.json').url;await p.goto(link);p.on('dialog',d=>d.accept());p.setDefaultTimeout(5500);
const cap=async n=>{let s=await snapshot(p);save('flows/'+w+'-'+n+'.json',s);await shot(p,'flows/'+w+'-'+n);console.log(w,s.text.slice(-500),s.controls.slice(-15))};
if(w===1440){await p.locator('#toggle').click();await p.locator('#fileBtn').click();await cap('file-menu')}
else {const chosen=p.waitForEvent('filechooser');if(w===390)await p.getByRole('button',{name:'匯入活動'}).tap();else await p.locator('#import').tap();await (await chosen).setFiles('arena/transfer-fourth/inputs/'+(w===390?'checkin-desk/samples/evening.json':'map-rounds/samples/round.json'));await pause(550);await cap('phone-first')}
await p.close()}))}finally{await b.close()}})();
