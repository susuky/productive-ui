require('./browser.cjs')(async({open})=>{
for (const [w,h] of [[1440,900],[390,640],[320,480]]){
const p=await open(w,h);await p.screenshot({path:'output/first'+w+'.png'});
const n=p.locator('g.node[data-id="check_west"]');
console.log('svg',await n.boundingBox(),'note',await p.locator('#note').boundingBox())
if(w<500)await n.tap();else await n.click();
await p.waitForTimeout(200);console.log('selected',await p.textContent('#identity'))
await p.screenshot({path:'output/west'+w+'.png'})
}
})
