const run=require('./browser.cjs');
run(async open=>{
 for(const [w,h] of [[1440,900],[390,640],[320,480]]){
 const p=await open(w,h),q=s=>p.locator(s),touch=w<500, key=k=>p.keyboard.press(k);
 const action=async (sel,k)=>touch?q(sel).tap():key(k);
 const shot=async n=>{await p.screenshot({path:'output/'+n+'-'+w+'.png'});console.log(n,await p.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth,document.activeElement.id,...Array.from(document.querySelectorAll('dialog[open],dialog[open] form,#loans tr:first-child,#review,#picker,#results,#submitLoan')).filter(e=>e.clientWidth).map(e=>[e.id||e.tagName,e.clientWidth,e.scrollWidth,e.clientHeight,e.scrollHeight])]))};
 if(w!==390)await shot('home');
 await action('#newLoan','n');
 await p.keyboard.type('M-007');
 await action('#results button','Enter');
 for(const id of ['T-002','T-003','T-007']){
   if(touch)await q('#find').tap();
   await p.keyboard.type(id);await action('#results button','Enter')
 }
 if(w!==320)await shot('pick');
 if(touch){await q('#reviewButton').tap();await shot('review')}
 console.log(await q('dialog[open]').innerText());
 await p.context().close();
 }
});
