const {probe,map,image,put,peek}=require('./base.cjs')
probe(async({p,w,m,open,act,settle})=>{
const save=async n=>{let j=await peek(p);console.log(w,n,j.active,j.selection,j.undo, j.canvas.match(/<text id="ferry".*?<\/text>/)?.[0]);await image(p,w+n);put(w+n+'.txt',await map(p));put(w+n+'.json',j);put(w+n+'.aria',await p.locator('body').ariaSnapshot())}
await open('Cove.svg','drum'); await act('#svgcontent #ferry'); await save('t1')
console.log(w,await p.evaluate(()=>Array.from(document.querySelectorAll('[id*=text], [id*=name]')).map(e=>[e.tagName,e.id,e.getBoundingClientRect().x,e.getBoundingClientRect().height].join(' ')).join(', ')))
if(m){await act('#svgcontent #ferry');await act('#svgcontent #ferry')}else await p.locator('#svgcontent #ferry').dblclick()
await p.keyboard.type('Zap'); await save('t2')
await act('#tool_select');await act('#tool_text');await act('#svgcontent #ferry');await p.keyboard.type('Mix');await save('t3')
await act('#tool_select'); await act('#palette-toggle'); await act('#palette-new'); await save('pn')
})
