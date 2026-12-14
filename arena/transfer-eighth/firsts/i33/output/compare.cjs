const {run}=require('./host.cjs');
run(async({page,url})=>{
 const p=await page(320);await p.goto(url+'/input/product/#fixtures/workshop.sqlite');await p.waitForSelector('#result table');
 await p.evaluate(()=>{
 document.querySelector('.header h1 span').style.display='none';
 document.querySelector('.header').style.padding='5px';
 document.querySelector('.header').insertAdjacentHTML('beforeend','<button>Workspace ⌄</button>');
 document.querySelector('#editor').insertAdjacentHTML('beforebegin','<nav id="options"></nav>');
 const style=document.createElement('style');style.textContent='nav{display:flex;align-items:stretch;border-top:1px solid #ddd}nav button{padding:10px 9px;font-weight:bold}button{border:0;background:white;color:#1261aa;min-height:40px}nav button:first-child{flex:1;background:#e9f3ff;text-align:left}';document.head.append(style)
 });
 for(const [k,choices] of Object.entries({tabs:['People','Workshop fees','Roster','+'],menu:['☰  People  ⌄','+ New','Note','•••']})){
 await p.evaluate(choices=>{document.querySelector('#options').innerHTML=choices.map(t=>'<button>'+t+'</button>').join('')},choices);
 await p.screenshot({path:'output/option-'+k+'.png'});await p.locator('#options button').first().tap();
 await p.evaluate(choices=>{document.querySelector('#options button').innerText=choices[0].replace('People','Confirmed bookings · 木刻版畫')},choices);
 await p.screenshot({path:'output/option-'+k+'-long.png'});
 }
 await p.evaluate(()=>{document.querySelector('#editor').contentEditable='plaintext-only'});
 await p.locator('#editor').tap();await p.keyboard.press('Control+a');await p.keyboard.insertText('abc\ndef\n');await p.keyboard.press('Enter');await p.keyboard.type('next');await p.keyboard.press('Enter');
 console.log('native',await p.locator('#editor').evaluate(e=>[e.innerHTML,e.innerText,e.textContent]));
})
