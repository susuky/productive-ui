const {serve,fs,path,qs,dims,ui,write,shot}=require('./common.cjs'),{visits,enterTime,withdraw,change}=require('./keyboard.cjs');
const folder=process.argv[2]||'reach';fs.mkdirSync(path(folder),{recursive:true});
serve(async open=>{for(let q of qs){visits.length=0;
 await Promise.all(dims.map(async d=>{let pg=await open(q,d);const f=folder+'/'+q+'-'+d.join('x'),log={};let phone=d[0]<500;
 const bounds=()=>pg.evaluate(()=>{const out=[];for(const el of document.querySelectorAll('button,button *')){const rect=el.getBoundingClientRect();if(rect.width<2||rect.height<2||!el.innerText||!el.innerText.match(/S0\d+|\d\d:\d\d|North, Masters|Ava Chen|Mila Wong/))continue;if(rect.right>innerWidth+1||rect.left< -1||el.clientWidth>0&&el.scrollWidth>el.clientWidth+1)out.push([el.innerText,rect.x,rect.right,el.clientWidth,el.scrollWidth])}return {innerWidth,scrollWidth:document.documentElement.scrollWidth,overflow:out}});
 try{log.initial=await bounds();await enterTime(pg,q);await withdraw(pg,q);await change(pg,q);log.edited=await bounds();log.ui=await ui(pg);if(!phone)log.focusSteps=visits.slice();await pg.screenshot({path:path(f+'.png'),fullPage:true});console.log(q,d,log.initial.overflow.length,log.edited.overflow.length,log.ui.includes('31.95'))}
 catch(e){log.error=e.message;log.ui=await ui(pg);console.log(q,d,e.message.slice(0,200));await shot(pg,f+'-failure.png')}
 finally{write(f+'.json',log);await pg.context().close()}
 }))}})
