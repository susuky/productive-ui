require('./run.cjs')(async fresh=>{
const {page:p,capture}=await fresh(1440);
p.on('filechooser',c=>console.log('chooser',c.isMultiple()));
await p.evaluate(()=>{
 window.addEventListener('click',e=>console.log('window click',e.target.id,e.isTrusted,navigator.userActivation.isActive),true);
 window.addEventListener('keydown',e=>console.log('window keydown',e.target.id,e.key,navigator.userActivation.isActive),true);
});
p.on('console',e=>console.log(e.type(),e.text()));
for(const k of ['Tab','ArrowDown','ArrowDown','ArrowRight','Enter'])await p.keyboard.press(k);
await p.waitForTimeout(200);
await p.locator('#open-art').click();
await p.waitForTimeout(200);
await p.locator('#pin-art').click();
await p.locator('#compare-art').click();
await capture('probe');
console.log(await p.evaluate(()=>['#divider','#divider span','#proof-art','#proof-after'].map(sel=>{let n=document.querySelector(sel),s=getComputedStyle(n);return [sel,n.outerHTML.slice(0,230),s.display,s.zIndex,s.position,s.visibility,s.opacity,n.getBoundingClientRect().toJSON(),document.elementsFromPoint(innerWidth/2,innerHeight/2).map(x=>x.id)]})));
await p.locator('#back-to-edit').click();
await p.locator('#main_menu_0_0').click();
await p.locator('#main_menu_1_5').click();
console.log(await p.evaluate(()=>document.querySelector('.popup .radios').innerHTML.slice(0,1000)));
});
