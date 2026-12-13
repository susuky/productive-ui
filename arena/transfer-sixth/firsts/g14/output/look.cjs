const run=require('./browser.cjs');
const base=process.argv[2]||'first';
run(async fresh=>{
for(const [w,h] of [[320,480],[390,640],[1440,900]]){
const p=await fresh(w,h);p.on('console',m=>console.log(m.text()));
const snap=async name=>{
 await p.screenshot({path:'output/'+base+'-'+w+'-'+name+'.png'});
 console.log(name,await p.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth,document.documentElement.scrollHeight,...['#paper','.properties','[name=x]','.rotation'].map(sel=>{const el=document.querySelector(sel),r=el.getBoundingClientRect();return [r.x,r.y,r.width,r.height].map(Math.round)})]));
};
await snap('initial');
await p.locator('#next')[w<700?'tap':'click']();
await p.locator('[name=x]').fill('89');await p.keyboard.press('Enter');
await snap('overlap');
if(w<700){await p.locator('#openList').tap();await snap('list');await p.locator('#list button').nth(1).tap()}
await p.locator('#clear')[w<700?'tap':'click']();console.log('fixed',await p.locator('[name=x]').inputValue(),await p.locator('#warning').innerText());
await p.locator('#zoomIn')[w<700?'tap':'click']();
await snap('zoom');
await p.context().close();
}
});
