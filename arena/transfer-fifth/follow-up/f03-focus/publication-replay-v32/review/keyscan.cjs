const {server,launch,S,wait,open,storage,focus,keys,nav,tap,shot,read,prefs}=require('./ops.cjs')
;(async()=>{const {srv,url}=await server('svg');let b=await launch();try{
 await Promise.all(['ArrowDown','Tab','Shift+Tab','o'].map(async key=>{let a=[],p=await open(b,0,url,S,a);await prefs(p,0,a,2);await nav(p,a,/main_button/);await keys(p,a,'Enter');await wait(420);
 const ui=async()=>p.evaluate(()=>[...document.querySelectorAll('[role=menuitem]')].map(t=>[t.id,t.getAttribute('tabindex'),t.innerText,t.matches(':focus'),t.className,t.getAttribute('aria-selected')]));
 a.push(await ui());if(key==='Tab')console.log('items',a.at(-1));for(let n=0;n<4;n++){await keys(p,a,key);await wait(240);await shot(p,'menu-'+key+'-'+n);a.push(await ui())}
 console.log(key,a.filter(x=>Array.isArray(x)&&x[0]===key));storage(S,'key-'+key,a);await p.context().close()}))
 }finally{await b.close();srv.close()}})().catch(e=>{console.error(e);process.exitCode=1})
