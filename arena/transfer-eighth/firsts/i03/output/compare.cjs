const host=require('./host.cjs');
host(async({url,open})=>{
for(let design of ['list','picker']){
 const p=await open(320,480);await p.goto(url+'#fixtures/workshop.sqlite');await p.waitForSelector('#result tr');
 await p.evaluate(d=>{
 const q=[["Bookings · confirmed","SELECT * FROM bookings WHERE status = 'confirmed';"],["Bookings · waitlist","SELECT * FROM bookings WHERE status = 'waitlisted';"]];
 document.querySelector('h1 span').remove();document.querySelector('h1').insertAdjacentHTML('beforeend',' <button>Files ▾</button>');
 editor.insertAdjacentHTML('beforebegin','<nav><button id="q">Queries ▾</button><b></b><button>+ Save as</button></nav><aside></aside>');
 const nav=document.querySelector('nav'),list=document.querySelector('aside');
 if(d==='list')nav.before(list);
 nav.firstChild.hidden=d==='list';list.hidden=d!=='list';
 nav.firstChild.onclick=()=>list.hidden=!list.hidden;
 function show(i){editor.value=q[i][1];nav.querySelector('b').textContent=q[i][0]; list.innerHTML=q.map(([name,sql],j)=>'<button>'+(i===j?'✓ ':'')+name+'<small>'+sql+'</small></button>').join('');[...list.children].forEach((b,j)=>b.onclick=()=>{show(j);list.hidden=d!=='list'});document.querySelector('#execute').click()}
 show(0)
 },design);
 await p.addStyleTag({content:'header.header{padding:6px 10px} nav{display:flex;justify-content:space-between;align-items:center;padding:2px 6px;background:#e9f2ff} small{display:block;font-family:monospace;font-size:12px;color:#455668} b{font-size:14px;padding:3px} nav button,aside button, h1 button{min-height:39px;background:white;border:0;color:#005999;font-size:14px;white-space:nowrap} aside button{display:block;text-align:left;padding:6px 14px;width:100%;white-space:normal;border-bottom:1px solid #dee5ed} .sqlime-editor{padding:9px;font-size:15px}'});
 for(let state of ['confirmed','waitlist']){
 if(state==='waitlist'){if(design==='picker')await p.locator('#q').tap();await p.locator('aside button').last().tap()}
 await p.screenshot({path:'output/'+design+'-'+state+'.png'}); console.log(design,state,await p.evaluate(()=>[innerWidth,innerHeight,document.querySelector('#result').getBoundingClientRect().top,editor.innerText]));
 }
}
},'input/product');
