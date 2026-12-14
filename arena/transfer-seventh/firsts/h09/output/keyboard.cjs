require('./run.cjs')(async fresh=>{
const {page:p}=await fresh(1440);
const list=async name=>{
 const a=[];
 for(let i=0;i<16;i++){
 await p.keyboard.press('Tab');
 a.push(await p.evaluate(()=>document.activeElement.id||document.activeElement.className||document.activeElement.tagName));
 }
 console.log(name,a);
}
await list('init');
const r=await p.locator('#canvas_minipaint').boundingBox();
await p.mouse.move(r.x+12,r.y+12);await p.mouse.down();await p.mouse.move(r.x+70,r.y+70,{steps:8});await p.mouse.up();
await list('after');
console.log(await p.evaluate(()=>Array.from(document.querySelectorAll('input,button,[tabindex]')).filter(n=>n.offsetWidth &&n.tabIndex>=0).length));
});
