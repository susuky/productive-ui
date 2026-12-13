const {probe,map,image,put,peek}=require('./base.cjs')
probe(async({p,w,m,open,act,settle})=>{
if(w===390)return
await open('Cove.svg','drum'); await act('#svgcontent #drum')
console.log(w,await p.evaluate(()=>[document.querySelector('#tool_undo').outerHTML,Array.from(document.querySelectorAll('p')).filter(e=>e.innerText.includes('Cove')).map(e=>e.outerHTML),document.querySelector('#palette-name').closest('form')?.outerHTML.slice(0,1200)]))
for(let id of ['elem_id','elem_class','selected_x','rect_width']){let l=p.locator('#'+id+' input'); console.log(id,await l.count()); await act('#'+id+' input'); console.log((await peek(p)).active);await image(p,w+'-other-'+id);await p.keyboard.press('Tab');console.log('tab',(await peek(p)).active)}
await act('se-text#sidepanel_handle');await settle();await image(p,w+'layers'); put(w+'layers.txt',await map(p));console.log(await p.locator('body').ariaSnapshot().then(s=>s.slice(-1300)))
})
