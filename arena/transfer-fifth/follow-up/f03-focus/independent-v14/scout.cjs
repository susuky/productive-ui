const {launch,editor,screens,selection,snapshot}=require('../replay-support/editor.cjs');
const ask=async(p)=>console.log(await p.evaluate(()=>[...document.querySelectorAll('[id],#palette *')].filter(e=>e.getBoundingClientRect().width&&getComputedStyle(e).visibility!=='hidden'&&!(e.closest('svg')||e.tagName==='OPTION')).map(e=>e.id||(e.tagName+'.'+e.className)).join(' ')))
async function go(){let b=await launch(),err=[];try{for(let size of screens.filter(x=>x[0]!=390)){
const {page:p,open,act,settle}=await editor(b,'../reviewed-v14/site',size,err);await open("Heliotrope.svg","stern");console.log(await snapshot(p));await act('#svgcontent #stern');await settle();await ask(p); console.log('selected',await selection(p)); console.log(await p.evaluate(()=>[...document.querySelectorAll('#palette button,input, [id*=undo], [id*=redo], [id*=rect_x], [id*=attr]')].filter(e=>e.getBoundingClientRect().width).map(e=>[e.outerHTML.slice(0,220),e.shadowRoot?.innerHTML.slice(-450)])));await p.screenshot({path:'scout'+size[0]+'.png'})
}}finally{console.log(err);await b.close()}}
go().catch(console.error)
