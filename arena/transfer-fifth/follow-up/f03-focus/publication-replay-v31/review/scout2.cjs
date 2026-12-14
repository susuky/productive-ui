const {session,sleep,save,actions}=require('./helpers.cjs');
session(async({fresh,tab})=>{
 const b=await fresh();
 await Promise.all(['arena','svg','keyboard','open'].map(async type=>{
 const i=['arena','keyboard'].includes(type)?0:2;
 let t=await actions(await tab(b,i,'discover-'+type,type==='arena'?type:'svg')),{p,out,k,keys,snap,hit,show,view,press,data,prefs}=t;
 if(type==='arena'){await press('#conditions-tab');let v=await p.locator('select:visible').evaluateAll(els=>els.map(e=>[e.id,[...e.options].map(a=>[a.textContent.trim(),a.value,a.index])]));save(out+'/options.json',v);console.log('arena',JSON.stringify(v[0]),JSON.stringify(v[1][1].slice(0,10)));return}
 if(type==='keyboard'){await keys('Tab','Tab','Enter');await sleep(450);let all=[];for(let n=1;n<=20;n++)all.push((await keys('Tab')).slice(0,6));console.log('focus',JSON.stringify(all));await hit(45,18);let menu=[];for(let n=0;n<=13;n++)menu.push((await keys('ArrowDown')).slice(0,6));console.log('menu',JSON.stringify(menu));return}
 await prefs();
 if(type==='svg'){await press('#palette-toggle');await press('#palette-new');await snap('new');console.log('new',JSON.stringify((await view()).slice(0,22)));return}
 await hit(49,13);await snap('menufirst');let menu=await view('se-menu-item');console.log('items',JSON.stringify(menu));if(!menu.length)return;
 let choose=p.waitForEvent('filechooser',{timeout:3300});await press('#tool_open');let pick=await choose;await pick.setFiles(process.env.D+'/sapphire.svg');await sleep(650);await snap('opened');console.log('opened',JSON.stringify(await data('opened')));
 }))
})
