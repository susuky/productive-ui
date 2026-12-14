import {run} from './host.mjs'
await run(async({open})=>{
 const p=await open(320,'input/product/#fixtures/workshop.sqlite')
 await p.addStyleTag({content:'.header{padding:4px 8px}.header h1>span{display:none}.header h1{font-size:0;display:flex;align-items:center}.db-name{font-size:14px}.header button,nav button{font:14px Arial;color:#075cbd;border:0;background:none;padding:4px 8px;min-height:40px}nav{display:flex;align-items:center;padding:0 4px;background:#f1f5f9;overflow:auto}nav button{flex:none}nav button[aria-current=true]{border-bottom:3px solid #085ec0;color:#183452;font-weight:600}nav button:last-child{margin-left:auto}.sqlime-editor{padding:12px;min-height:94px}.sqlime-result-section{padding:0 8px}.sqlime-result table{font-size:14px}.sqlime-result table td{white-space:nowrap}'})
 await p.locator('header').evaluate(h=>h.insertAdjacentHTML('beforeend','<button>Workspace ▾</button>'))
 for(const variant of ['tabs','picker']){
 await p.locator('header').evaluate((h,v)=>{
   document.querySelector("nav")?.remove()
   h.insertAdjacentHTML('afterend',v==='tabs'?'<nav><button aria-current="true">Roster · All</button><button>Roster · Confirmed</button><button>+</button></nav>':'<nav><button aria-current="true">☰ &nbsp; Roster · All ▾</button><button>Note</button><button>+ New</button></nav>')
   const el=document.querySelector("nav")
   el.onclick=()=>{el.innerHTML=v==='tabs'?'<button>Roster · All</button><button aria-current="true">Roster · Confirmed</button><button>+</button>':'<button aria-current="true">☰ &nbsp; Roster · Confirmed ▾</button><button>Note</button><button>+ New</button>';document.querySelector("#editor").value="SELECT name, title FROM confirmed_roster"}
 },variant)
 await p.locator('#editor').evaluate(e=>e.value='select * from people limit 10')
 await p.locator('#execute').tap()
 await p.screenshot({path:'output/'+variant+'-before.png'})
 await p.locator(variant==='tabs'?'nav button:nth-child(2)':'nav button:first-child').tap()
 await p.locator('#execute').tap()
 await p.screenshot({path:'output/'+variant+'-after.png'})
 }
})
